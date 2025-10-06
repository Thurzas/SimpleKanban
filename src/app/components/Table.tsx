import { FormEvent, useEffect, useState } from "react";
import { Droppable } from "react-beautiful-dnd";
import PostIt, { type Post } from "./PostIt";
import styles from "../styles/Table.module.css";
import { randomColor } from "./utils";
import { useBoard } from "../contexts/boardContext";

interface TableProps {
  table: {
    id: string;
    title: string;
    postIds: string[];
  };
  posts: Post[];
}

const Table = ({ table, posts }: TableProps) => {
  const [isAdding, setIsAdding] = useState(false);
  const [isModifying, setIsModifying] = useState(false);
  const [form, setForm] = useState({ title: "", description: "", author: "" });
  const [modifyForm, setModifyForm] = useState({
    title: table.title != null ? table.title : "",
  });
  const [color, setColor] = useState("");
  const { addPost, deletePost, deleteTable, updateTableTitle } = useBoard();
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title) return;
    addPost(
      table.id,
      form.title,
      form.description,
      form.author,
      color ? color : undefined,
    );
    setForm({ title: "", description: "", author: "" });
    setIsAdding(false);
  };

  const handleModifySubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!modifyForm.title.trim()) return;

    // 🔥 met à jour dans le contexte (et donc localStorage)
    updateTableTitle(table.id, modifyForm.title);

    setModifyForm({ title: "" });
    setIsModifying(false);
  };

  return (
    <div className={styles.table}>
      {isModifying ? (
        <div className={styles.header}>
          <form onSubmit={handleModifySubmit}>
            <h2 className={styles.title}>
              <input
                placeholder={table.title}
                value={modifyForm.title}
                onChange={(e) => setModifyForm({ title: e.target.value })}
              ></input>
            </h2>
            <button type="submit" className={styles.addBtn}>
              ✔️
            </button>
            <button
              type="button"
              className={styles.modifyBtn}
              onClick={() => setIsModifying(false)}
            >
              ❌
            </button>
          </form>
        </div>
      ) : (
        <div className={styles.header}>
          <div className={styles.headerScotchLeft}></div>
          <div className={styles.headerScotchRight}></div>
          <h2 className={styles.title}>{table.title}</h2>
          <button
            type="button"
            className={styles.addBtn}
            onClick={() => {
              setIsAdding(true);
              setColor(randomColor());
            }}
          >
            ➕
          </button>
          <button
            type="button"
            className={styles.modifyBtn}
            onClick={() => setIsModifying(true)}
          >
            ✏️
          </button>
          <button
            type="button"
            className={styles.deleteBtn}
            onClick={() => {
              if (
                confirm(
                  "Attention ! supprimer un tableau supprime aussi ses post-its, voulez vous continuer ?",
                )
              ) {
                deleteTable(table.id);
              }
            }}
            aria-label="Supprimer le tableau"
          >
            🗑️
          </button>
        </div>
      )}

      <Droppable
        droppableId={table.id}
        isDropDisabled={false}
        isCombineEnabled={false}
        ignoreContainerClipping={false}
        direction="vertical"
      >
        {(provided: {
          innerRef: React.Ref<HTMLDivElement> | undefined;
          droppableProps: React.JSX.IntrinsicAttributes &
            React.ClassAttributes<HTMLDivElement> &
            React.HTMLAttributes<HTMLDivElement>;
          placeholder:
            | string
            | number
            | bigint
            | boolean
            | React.ReactElement<
                unknown,
                string | React.JSXElementConstructor<any>
              >
            | Iterable<React.ReactNode>
            | React.ReactPortal
            | Promise<
                | string
                | number
                | bigint
                | boolean
                | React.ReactPortal
                | React.ReactElement<
                    unknown,
                    string | React.JSXElementConstructor<any>
                  >
                | Iterable<React.ReactNode>
                | null
                | undefined
              >
            | null
            | undefined;
        }) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className={styles.content}
          >
            {posts.map((post, index) => (
              <PostIt
                key={post.id}
                post={post}
                index={index}
                deletePost={deletePost}
              />
            ))}
            {provided.placeholder}
          </div>
        )}
      </Droppable>

      {isAdding && (
        <form
          onSubmit={handleSubmit}
          className={`${styles.form} ${styles[color]}`}
        >
          <input
            placeholder="Titre"
            className={styles.input}
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
          <textarea
            className={styles.textarea}
            placeholder="Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
          <input
            placeholder="Auteur"
            className={styles.input}
            value={form.author}
            onChange={(e) => setForm({ ...form, author: e.target.value })}
          />
          <div className={styles.actions}>
            <button type="submit" className={styles.addBtn}>
              ✔️
            </button>
            <button
              type="button"
              className={styles.modifyBtn}
              onClick={() => setIsAdding(false)}
            >
              ❌
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

export default Table;
