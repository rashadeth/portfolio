import type { Metadata } from "next";
import BookApp from "@/components/books/BookApp";
import "@/components/books/books.css";

export const metadata: Metadata = {
  title: "Book Reader",
  description: "An interactive reader with page-turn sound, read-aloud, word lookup and explainers.",
  robots: { index: false, follow: false },
};

export default function BooksPage() {
  return <BookApp />;
}
