
"use client";

import { useEffect, useState } from "react";

type NewsItem = {
  _id: string;
  title: string;
  content: string;
  image: string;
  createdAt: string;
};

export default function NewsPage() {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchNews() {
      try {
        const response = await fetch("/api/news", {
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("Failed to load news");
        }

        const data = await response.json();

        if (!Array.isArray(data)) {
          throw new Error("Invalid news response");
        }

        setNews(data);
      } catch (err) {
        console.error("News loading error:", err);
        setError("Unable to load news at the moment.");
      } finally {
        setLoading(false);
      }
    }

    fetchNews();
  }, []);

  return (
    <main>
      {/* Page Header */}
      <section className="py-5 bg-light">
        <div className="container text-center">
          <h1 className="fw-bold text-rdd-red">
            Latest News
          </h1>

          <p className="text-muted mb-0">
            Latest updates, activities and announcements from the
            Research & Documentation Directorate.
          </p>
        </div>
      </section>

      {/* News */}
      <section className="py-5">
        <div className="container">

          {loading && (
            <div className="text-center py-5">
              <div className="spinner-border text-success" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
              <p className="text-muted mt-3">Loading latest news...</p>
            </div>
          )}

          {error && (
            <div className="alert alert-danger text-center">
              {error}
            </div>
          )}

          {!loading && !error && news.length === 0 && (
            <div className="text-center py-5">
              <h4>No News Available</h4>
              <p className="text-muted">
                Please check back later for updates.
              </p>
            </div>
          )}

          {!loading && !error && news.length > 0 && (
            <div className="row g-4">
              {news.map((item) => (
                <div className="col-md-6 col-lg-4" key={item._id}>
                  <article className="card h-100 border-0 shadow-sm overflow-hidden">

                    {item.image && (
                      <img
                        src={item.image}
                        alt={item.title}
                        className="w-100"
                        style={{
                          height: "220px",
                          objectFit: "cover",
                        }}
                      />
                    )}

                    <div className="card-body p-4">
                      <div className="d-flex justify-content-between align-items-center mb-3">
                        <span className="badge bg-rdd-green">
                          Directorate News
                        </span>

                        <small className="text-muted">
                          {new Date(item.createdAt).toLocaleDateString(
                            "en-GB",
                            {
                              day: "numeric",
                              month: "long",
                              year: "numeric",
                            }
                          )}
                        </small>
                      </div>

                      <h4 className="fw-bold mb-3">
                        {item.title}
                      </h4>

                      <p className="text-muted">
                        {item.content}
                      </p>
                    </div>

                  </article>
                </div>
              ))}
            </div>
          )}

        </div>
      </section>
    </main>
  );
}
