import Link from "next/link";
import css from "./Header.module.css";
import AuthNavigation from "../AuthNavigation/AuthNavigation";

export default function Header() {
  return (
    <header className={css.header}>
      <Link href="/" className={css.logo}>
        NoteHub
      </Link>

      <nav className={css.navigation}>
        <Link href="/">Home</Link>
        <Link href="/notes/filter/all">Notes</Link>
        <ul className={css.navigationList}><AuthNavigation /></ul>
      </nav>
    </header>
  );
}
