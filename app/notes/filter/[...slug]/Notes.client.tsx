"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";
import { useDebouncedCallback } from "use-debounce";

import NoteList from "../../../../components/NoteList/NoteList";
import Pagination from "../../../../components/Pagination/Pagination";
import SearchBox from "../../../../components/SearchBox/SearchBox";
import { fetchNotes } from "../../../../lib/api";

import css from "./Notes.module.css";

interface NotesClientProps {
  tag: string;
}

export default function NotesClient({ tag }: NotesClientProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const [searchValue, setSearchValue] = useState("");

  const debouncedSearch = useDebouncedCallback((value: string) => {
    setCurrentPage(1);
    setSearchValue(value);
  }, 500);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["notes", currentPage, searchValue, tag],
    queryFn: () =>
      fetchNotes({
        page: currentPage,
        perPage: 12,
        ...(searchValue && { search: searchValue }),
        ...(tag !== "all" && { tag }),
      }),
    placeholderData: keepPreviousData,
  });

  const handleSearch = (value: string) => {
    debouncedSearch(value);
  };

  if (isLoading) {
    return <p>Loading notes...</p>;
  }

  if (isError) {
    return <p>Something went wrong. Please try again.</p>;
  }

  return (
    <section className={css.app}>
      <div className={css.toolbar}>
        <SearchBox value={searchValue} onSearch={handleSearch} />

        {data && data.totalPages > 1 && (
          <Pagination
            totalPages={data.totalPages}
            currentPage={currentPage}
            onPageChange={setCurrentPage}
          />
        )}

        <Link href="/notes/action/create">Create note</Link>
      </div>

      {data && data.notes.length > 0 ? (
        <NoteList notes={data?.notes ?? []} />
      ) : (
        <p>No notes found.</p>
      )}
    </section>
  );
}
