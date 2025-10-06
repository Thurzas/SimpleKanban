import Image from "next/image";
import styles from "./page.module.css";
import Board from "./components/Board";
import { BoardProvider } from "./contexts/boardContext";

export default function Home() {
  return (
    <div className={styles.page}>
      <main className={styles.main}>
        <BoardProvider>
          <Board />
        </BoardProvider>
      </main>
      <footer className={styles.footer}>
        <p>Do what you want with this kanban.</p>
      </footer>
    </div>
  );
}
