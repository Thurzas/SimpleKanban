"use client"
import { DragDropContext, type DropResult } from "react-beautiful-dnd";
import Table from "./Table";
import type { Post } from "./PostIt";
import { FormEvent, useEffect, useState } from "react";
import styles from "../styles/Board.module.css";
import { randomColor, randomPinColor } from "./utils";

interface TableType {
  id: string;
  title: string;
  postIds: string[];
}

interface DataType {
  tables: Record<string, TableType>;
  posts: Record<string, Post>;
}

const Board = () => {
  const [isAdding, setIsAdding] = useState(false);
  const [form, setForm] = useState({ title: ""});
  const [data, setData] = useState<DataType | null>(null);


  // Board.tsx
  useEffect(() => {
    const saved = localStorage.getItem("boardData");
    if (saved) {
      setData(JSON.parse(saved));
    }
    else
    {
      setData({
        tables: {
          table1: { id: "table1", title: "À faire", postIds: ["post1", "post2", "post3"] },
          table2: { id: "table2", title: "En cours", postIds: [] }
        },
        posts: {
          post1: {
            id: "post1",
            title: "Phase 1",
            description: "Collect underpants",
            author: "Alice",
            color: randomColor(),
            pinColor: randomPinColor() 
          },
          post2: {
            id: "post2",
            title: "Phase 2",
            description: "?",
            author: "Alice",
            color: randomColor(),
            pinColor: randomPinColor() 
          },
          post3: {
            id: "post3",
            title: "Phase 3",
            description: "Profit",
            author: "Alice",
            color: randomColor(),
            pinColor: randomPinColor() 
          }
        }    
      })      
    }
  }, []);

  useEffect(() => {
    if (data) {
      localStorage.setItem("boardData", JSON.stringify(data));
    }
  }, [data]);

  const onDragEnd = (result: DropResult) => {
    const { source, destination, draggableId } = result;
    if (!destination) return;
    if (source.droppableId === destination.droppableId && source.index === destination.index) return;
    if( data == null) return;

    const start = data.tables[source.droppableId];
    const finish = data.tables[destination.droppableId];

    if (start === finish) {
      const newPostIds = Array.from(start.postIds);
      newPostIds.splice(source.index, 1);
      newPostIds.splice(destination.index, 0, draggableId);

      const newTable = { ...start, postIds: newPostIds };
      setData({ ...data, tables: { ...data.tables, [newTable.id]: newTable } });
      return;
    }

    const startPostIds = Array.from(start.postIds);
    startPostIds.splice(source.index, 1);
    const newStart = { ...start, postIds: startPostIds };

    const finishPostIds = Array.from(finish.postIds);
    finishPostIds.splice(destination.index, 0, draggableId);
    const newFinish = { ...finish, postIds: finishPostIds };

    setData({
      ...data,
      tables: { ...data.tables, [newStart.id]: newStart, [newFinish.id]: newFinish }
    });
  };

  const addPost = (tableId: string, title: string, description: string, author: string, color?:string) => {
    setData((prev) => {
      if (!prev) return prev;
      const newId = `post-${Date.now()}`;
      const newPost: Post = {
        id: newId,
        title,
        description,
        author,
        color: color?color:randomColor(),
        pinColor: randomPinColor()
      };
      return {
        posts: { ...prev.posts, [newId]: newPost },
        tables: {
          ...prev.tables,
          [tableId]: {
            ...prev.tables[tableId],
            postIds: [...prev.tables[tableId].postIds, newId]
          }
        }
      };
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.title) return;
    setForm({ title: ""});
    const newId =  `table-${ Date.now() } `;
    setData((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        tables: { ...prev.tables, [newId]: { id: newId, title: form.title, postIds: [] } }
      };
    });
    setIsAdding(false);
  };

const deletePost = (postId: string) => {
  setData((prev) => {
    if (!prev) return prev;
    // Supprime le post
    const { [postId]: _, ...remainingPosts } = prev.posts;
    // Supprime des tableaux
    const newTables = Object.fromEntries(
      Object.entries(prev.tables).map(([tid, t]) => [
        tid,
        { ...t, postIds: t.postIds.filter((id) => id !== postId) }
      ])
    );
    return { ...prev, posts: remainingPosts, tables: newTables };
  });
};

const deleteTable = (tableId: string) => {
  setData((prev) => {
    if (!prev) return prev;
    const { [tableId]: _, ...remainingTables } = prev.tables;
    return { ...prev, tables: remainingTables };
  });
};

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <div className={styles.board}>
        {data!=null && Object.values(data.tables).map((table) => {
          const posts = table.postIds.map((id) => data.posts[id]);
          return <Table key={table.id} table={table} posts={posts} addPost={addPost} deletePost={deletePost} deleteTable={deleteTable}/>;
        })}
      {isAdding ? (
        <form onSubmit={handleSubmit} className={styles.form}>
          <input
            placeholder="Titre"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
          <div className={styles.actions}>
            <button type="button" onClick={() => setIsAdding(false)}>Annuler</button>
            <button type="submit">Ajouter</button>
          </div>
        </form>
      ) : (
        <button type="button" onClick={() => setIsAdding(true)} className={styles.addBtn}>
          + Ajouter un tableau
        </button>
      )}
      </div>
    </DragDropContext>
  );
};

export default Board;
