
"use client";

import { useEffect, useState } from "react";
import { FaFilePdf, FaDownload } from "react-icons/fa";
import Link from "next/link";

type Publication = {
  _id: string;
  title: string;
  description: string;
  pdf: string;
  createdAt: string;
};

export default function Publications() {
  const [publications, setPublications] = useState<Publication[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchPublications() {
      try {
        const response = await fetch("/api/publications", {
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("Failed to fetch publications");
        }

        const data = await response.json();

        setPublications(
          Array.isArray(data) ? data.slice(0, 3) : []
        );
      } catch (error) {
        console.error("Homepage Publications Error:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchPublications();
  }, []);

  return (
    <section className="py-5">
      <div className="container">

        <div className="text-center mb-5">
          <h2 className="fw-bold text-rdd-red">
            Publications & Reports
          </h2>

          <p className="text-muted">
            Access research reports, policy briefs and official publications.
          </p>
        </div>

        {loading ? (
          <div className="text-center py-4">
            <div className="spinner-border text-success">
              <span className="visually-hidden">Loading...</span>
            </div>
          </div>
        ) : publications.length === 0 ? (
          <p className="text-center text-muted">
            No publications available at the moment.
          </p>
        ) : (
          <div className="row g-4">
            {publications.map((item) => (
              <div className="col-lg-4" key={item._id}>
                <div className="publication-card h-100">

                  <FaFilePdf
                    size={45}
                    className="text-danger mb-3"
                  />

                  <h5>{item.title}</h5>

                  <p>{item.description}</p>

                  <Link
                    href={item.pdf}
                    className="btn btn-rdd mt-auto"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <FaDownload className="me-2" />
                    Download
                  </Link>

                </div>
              </div>
            ))}
          </div>
        )}

        <div className="text-center mt-4">
          <Link href="/publications" className="btn btn-outline-success">
            View All Publications
          </Link>
        </div>

      </div>
    </section>
  );
}
