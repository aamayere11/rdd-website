
"use client";

import { useEffect, useState } from "react";

type NewsItem = {
  _id: string;
  title: string;
  content: string;
  image: string;
  createdAt: string;
};

export default function News() {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchNews() {
      try {
        const response = await fetch("/api/news", {
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("Failed to fetch news");
        }

        const data = await response.json();

        if (Array.isArray(data)) {
          setNews(data.slice(0, 3));
        }
      } catch (error) {
        console.error("Homepage news error:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchNews();
  }, []);

  return (
    <section className="py-5 bg-light">
      <div className="container">
        {/* Section Header */}
        <div className="text-center mb-5">
          <h2 className="fw-bold text-rdd-green">
            Latest News
          </h2>

          <p className="text-muted mb-0">
            Latest activities, updates and developments from
            the Research and Documentation Directorate.
          </p>
        </div>

        {/* Loading */}
        {loading && (
          <div className="text-center py-4">
            <div className="spinner-border text-success" />
            <p className="text-muted mt-2">Loading latest news...</p>
          </div>
        )}

        {/* News Cards */}
        {!loading && news.length > 0 && (
          <div className="row g-4">
            {news.map((item) => (
              <div className="col-md-6 col-lg-4" key={item._id}>
                <article className="card h-100 border-0 shadow-sm overflow-hidden">
                  {/* Image */}
                  {item.image && (
                    <div
                      style={{
                        position: "relative",
                        height: "220px",
                      }}
                    >
                      <img
                        src={item.image}
                        alt={item.title}
                        className="w-100 h-100"
                        style={{ objectFit: "cover" }}
                      />
                    </div>
                  )}

                  {/* Content */}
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
                  </div>
                </article>
              </div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && news.length === 0 && (
          <p className="text-center text-muted">
            No news available at the moment.
          </p>
        )}
      </div>
    </section>
  );
}
