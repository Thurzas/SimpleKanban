"use client";
import { DragDropContext } from "react-beautiful-dnd";
import Table from "./Table";
import styles from "../styles/Board.module.css";
import { useState } from "react";
import { useBoard } from "../contexts/boardContext";

const Board = () => {
  const { data, addTable, onDragEnd } = useBoard();
  const [isAdding, setIsAdding] = useState(false);
  const [title, setTitle] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addTable(title);
    setTitle("");
    setIsAdding(false);
  };

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <div className={styles.board}>
        {data &&
          Object.values(data.tables).map((table) => {
            const posts = table.postIds.map((id) => data.posts[id]);
            return <Table key={table.id} table={table} posts={posts} />;
          })}
        {isAdding ? (
          <form onSubmit={handleSubmit} className={styles.form}>
            <input
              placeholder="Titre"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <div className={styles.actions}>
              <button type="button" onClick={() => setIsAdding(false)}>
                Annuler
              </button>
              <button type="submit">Ajouter</button>
            </div>
          </form>
        ) : (
          <button
            type="button"
            className={styles.addBtn}
            onClick={() => setIsAdding(true)}
          >
            + Ajouter un tableau
          </button>
        )}
      </div>
    </DragDropContext>
  );
};

export default Board;
