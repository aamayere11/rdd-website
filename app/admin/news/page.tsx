
"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";

type NewsItem = {
  _id: string;
  title: string;
  content: string;
  image: string;
  createdAt: string;
};

export default function AdminNewsPage() {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [image, setImage] = useState("");

  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const [news, setNews] = useState<NewsItem[]>([]);
  const [loadingNews, setLoadingNews] = useState(true);
  const [deletingId, setDeletingId] = useState("");

  // GET ALL NEWS
  async function fetchNews() {
    try {
      setLoadingNews(true);

      const response = await fetch("/api/news");
      if (!response.ok) {
        throw new Error("Failed to fetch news");
      }

      const data = await response.json();
      setNews(data);
    } catch (error) {
      console.error("Fetch News Error:", error);
      setMessage("Failed to load news.");
    } finally {
      setLoadingNews(false);
    }
  }

  useEffect(() => {
    fetchNews();
  }, []);

  // IMAGE UPLOAD TO CLOUDINARY
  async function handleImageUpload(
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setMessage("Please select a valid image.");
      e.target.value = "";
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setMessage("Image must not exceed 10MB.");
      e.target.value = "";
      return;
    }

    setUploading(true);
    setMessage("");

    try {
      const formData = new FormData();

      formData.append("file", file);
      formData.append("upload_preset", "rdd_news_upload");
      formData.append("folder", "rdd-news");

      const response = await fetch(
        "https://api.cloudinary.com/v1_1/dypx8zhlf/image/upload",
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error?.message || "Image upload failed."
        );
      }

      setImage(data.secure_url);
      setMessage("Image uploaded successfully!");
    } catch (error) {
      console.error("Image Upload Error:", error);
      setMessage(
        error instanceof Error
          ? error.message
          : "Image upload failed."
      );
    } finally {
      setUploading(false);
    }
  }

  // ADD NEWS
  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!image) {
      setMessage("Please upload a news image first.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const response = await fetch("/api/news", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title,
          content,
          image,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to add news.");
      }

      setMessage("News added successfully!");
      setTitle("");
      setContent("");
      setImage("");

      const fileInput = document.getElementById(
        "newsImage"
      ) as HTMLInputElement | null;

      if (fileInput) fileInput.value = "";

      await fetchNews();
    } catch (error) {
      console.error("Add News Error:", error);
      setMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  // DELETE NEWS
  async function handleDelete(id: string) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this news?"
    );

    if (!confirmed) return;

    setDeletingId(id);
    setMessage("");

    try {
      const response = await fetch("/api/news", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete news.");
      }

      setMessage("News deleted successfully!");
      await fetchNews();
    } catch (error) {
      console.error("Delete News Error:", error);
      setMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong."
      );
    } finally {
      setDeletingId("");
    }
  }

  return (
    <main className="min-vh-100 bg-light py-5">
      <div className="container">

        {/* HEADER */}
        <div className="d-flex justify-content-between align-items-center mb-5">
          <div>
            <h1 className="fw-bold text-rdd-green">
              Manage News
            </h1>
            <p className="text-muted mb-0">
              Research & Documentation Directorate, Kano State
            </p>
          </div>

          <Link href="/admin" className="btn btn-outline-secondary">
            <i className="bi bi-arrow-left me-2"></i>
            Dashboard
          </Link>
        </div>

        {/* MESSAGE */}
        {message && (
          <div className="alert alert-info">
            {message}
          </div>
        )}

        {/* ADD NEWS FORM */}
        <div className="row justify-content-center">
          <div className="col-lg-9">
            <div className="card border-0 shadow-sm">
              <div className="card-body p-4 p-md-5">

                <h2 className="fw-bold mb-4">
                  Add New News
                </h2>

                <form onSubmit={handleSubmit}>

                  <div className="mb-3">
                    <label className="form-label fw-semibold">
                      News Title
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Enter news title"
                      required
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-semibold">
                      News Content
                    </label>
                    <textarea
                      className="form-control"
                      rows={6}
                      value={content}
                      onChange={(e) => setContent(e.target.value)}
                      placeholder="Write news content..."
                      required
                    />
                  </div>

                  <div className="mb-4">
                    <label className="form-label fw-semibold">
                      News Image
                    </label>
                    <input
                      id="newsImage"
                      type="file"
                      accept="image/*"
                      className="form-control"
                      onChange={handleImageUpload}
                      disabled={uploading}
                      required={!image}
                    />

                    {uploading && (
                      <p className="text-muted mt-2">
                        Uploading image...
                      </p>
                    )}

                    {image && (
                      <div className="mt-3">
                        <p className="text-success small">
                          Image uploaded successfully.
                        </p>
                        <img
                          src={image}
                          alt="News preview"
                          className="img-fluid rounded"
                          style={{
                            maxHeight: "250px",
                            objectFit: "cover",
                          }}
                        />
                      </div>
                    )}
                  </div>

                  <button
                    type="submit"
                    className="btn btn-success px-4"
                    disabled={loading || uploading || !image}
                  >
                    {loading ? "Adding News..." : "Add News"}
                  </button>

                </form>
              </div>
            </div>
          </div>
        </div>

        {/* EXISTING NEWS */}
        <div className="mt-5">

          <div className="d-flex justify-content-between align-items-center mb-4">
            <div>
              <h2 className="fw-bold mb-1">
                Existing News
              </h2>
              <p className="text-muted mb-0">
                Total News: {news.length}
              </p>
            </div>

            <button
              type="button"
              className="btn btn-outline-success"
              onClick={fetchNews}
              disabled={loadingNews}
            >
              Refresh
            </button>
          </div>

          {loadingNews && (
            <div className="text-center py-5">
              <div className="spinner-border text-success">
                <span className="visually-hidden">
                  Loading...
                </span>
              </div>
            </div>
          )}

          {!loadingNews && news.length === 0 && (
            <div className="alert alert-secondary">
              No news available.
            </div>
          )}

          {!loadingNews && news.length > 0 && (
            <div className="row g-4">
              {news.map((item) => (
                <div
                  className="col-md-6 col-lg-4"
                  key={item._id}
                >
                  <div className="card border-0 shadow-sm h-100 overflow-hidden">

                    <img
                      src={item.image}
                      alt={item.title}
                      className="card-img-top"
                      style={{
                        height: "220px",
                        objectFit: "cover",
                      }}
                    />

                    <div className="card-body d-flex flex-column">

                      <small className="text-rdd-red mb-2">
                        {new Date(item.createdAt).toLocaleDateString(
                          "en-GB",
                          {
                            day: "numeric",
                            month: "long",
                            year: "numeric",
                          }
                        )}
                      </small>

                      <h5 className="fw-bold">
                        {item.title}
                      </h5>

                      <p className="text-muted">
                        {item.content}
                      </p>

                      <button
                        type="button"
                        className="btn btn-danger mt-auto"
                        onClick={() => handleDelete(item._id)}
                        disabled={deletingId === item._id}
                      >
                        {deletingId === item._id
                          ? "Deleting..."
                          : "Delete News"}
                      </button>

                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

        </div>
      </div>
    </main>
  );
}
