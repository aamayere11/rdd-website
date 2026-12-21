
import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import clientPromise from "@/lib/mongodb";
import { isAdminAuthenticated } from "@/lib/adminAuth";

// ==========================================
// GET ALL PUBLICATIONS - PUBLIC ACCESS
// ==========================================

export async function GET() {
  try {
    const client = await clientPromise;
    const db = client.db("rddwebsite");

    const publications = await db
      .collection("publications")
      .find({})
      .sort({ createdAt: -1 })
      .toArray();

    return NextResponse.json(publications);
  } catch (error) {
    console.error("Publications GET Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch publications",
      },
      { status: 500 }
    );
  }
}

// ==========================================
// ADD PUBLICATION - ADMIN ONLY
// ==========================================

export async function POST(request: Request) {
  try {
    if (!(await isAdminAuthenticated())) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized. Admin login required.",
        },
        { status: 401 }
      );
    }

    const body = await request.json();

    const title =
      typeof body.title === "string" ? body.title.trim() : "";

    const description =
      typeof body.description === "string"
        ? body.description.trim()
        : "";

    const pdf =
      typeof body.pdf === "string" ? body.pdf.trim() : "";

    if (!title || !description || !pdf) {
      return NextResponse.json(
        {
          success: false,
          message: "Title, description and PDF are required",
        },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db("rddwebsite");

    const result = await db
      .collection("publications")
      .insertOne({
        title,
        description,
        pdf,
        createdAt: new Date(),
      });

    return NextResponse.json(
      {
        success: true,
        message: "Publication added successfully",
        id: result.insertedId,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Publications POST Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to add publication",
      },
      { status: 500 }
    );
  }
}

// ==========================================
// DELETE PUBLICATION - ADMIN ONLY
// ==========================================

export async function DELETE(request: Request) {
  try {
    if (!(await isAdminAuthenticated())) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized. Admin login required.",
        },
        { status: 401 }
      );
    }

    const body = await request.json();
    const id = body.id;

    if (typeof id !== "string" || !ObjectId.isValid(id)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid publication ID",
        },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db("rddwebsite");

    const result = await db
      .collection("publications")
      .deleteOne({
        _id: new ObjectId(id),
      });

    if (result.deletedCount === 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Publication not found",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Publication deleted successfully",
    });
  } catch (error) {
    console.error("Publication DELETE Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to delete publication",
      },
      { status: 500 }
    );
  }
}
