"use client";
import type React from "react";
import { createContext, useContext, useEffect, useState } from "react";
import type { Post } from "../components/PostIt";
import { randomColor, randomPinColor } from "../components/utils";

interface TableType {
  id: string;
  title: string;
  postIds: string[];
}

interface DataType {
  tables: Record<string, TableType>;
  posts: Record<string, Post>;
}

interface BoardContextType {
  data: DataType | null;
  addTable: (title: string) => void;
  deleteTable: (id: string) => void;
  addPost: (tableId: string, title: string, description: string, author: string, color?: string) => void;
  deletePost: (postId: string) => void;
  editPost: (tableId: string, title: string, description: string, author: string, color: string) => void;
  updateData: (updater: (prev: DataType) => DataType) => void;
  onDragEnd: (result: any) => void;
  updateTableTitle: (tableId: string, newTitle: string) => void;
}

const BoardContext = createContext<BoardContextType | undefined>(undefined);

export const BoardProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [data, setData] = useState<DataType | null>(null);

  // Charger depuis localStorage
  useEffect(() => {
    const saved = localStorage.getItem("boardData");
    if (saved) {
      setData(JSON.parse(saved));
    } else {
      // Initialisation par défaut
      setData({
        tables: {
          table1: { id: "table1", title: "À faire", postIds: ["post1", "post2", "post3"] },
          table2: { id: "table2", title: "En cours", postIds: [] },
        },
        posts: {
          post1: {
            id: "post1",
            title: "Phase 1",
            description: "Collect underpants",
            author: "Alice",
            color: randomColor(),
            pinColor: randomPinColor(),
          },
          post2: {
            id: "post2",
            title: "Phase 2",
            description: "?",
            author: "Alice",
            color: randomColor(),
            pinColor: randomPinColor(),
          },
          post3: {
            id: "post3",
            title: "Phase 3",
            description: "Profit",
            author: "Alice",
            color: randomColor(),
            pinColor: randomPinColor(),
          },
        },
      });
    }
  }, []);

  // Sauvegarde dans localStorage
  useEffect(() => {
    if (data) {
      localStorage.setItem("boardData", JSON.stringify(data));
    }
  }, [data]);

  const updateTableTitle = (tableId: string, newTitle: string) => {
  setData((prev) => {
    if (!prev) return prev;
    const table = prev.tables[tableId];
    if (!table) return prev;

    return {
      ...prev,
      tables: {
        ...prev.tables,
        [tableId]: { ...table, title: newTitle },
      },
    };
  });
};

  // Fonctions principales
  const addTable = (title: string) => {
    setData((prev) => {
      if (!prev) return prev;
      const id = `table-${Date.now()}`;
      return {
        ...prev,
        tables: { ...prev.tables, [id]: { id, title, postIds: [] } },
      };
    });
  };

  const deleteTable = (id: string) => {
    setData((prev) => {
      if (!prev) return prev;
      const { [id]: _, ...tables } = prev.tables;
      return { ...prev, tables };
    });
  };

  const addPost = (tableId: string, title: string, description: string, author: string, color?: string) => {
    setData((prev) => {
      if (!prev) return prev;
      const id = `post-${Date.now()}`;
      const post: Post = {
        id,
        title,
        description,
        author,
        color: color || randomColor(),
        pinColor: randomPinColor(),
      };
      return {
        posts: { ...prev.posts, [id]: post },
        tables: {
          ...prev.tables,
          [tableId]: { ...prev.tables[tableId], postIds: [...prev.tables[tableId].postIds, id] },
        },
      };
    });
  };

  const editPost = (postId: string, title: string, description: string, author: string, color: string) => {
    setData((prev) => {
      if (!prev) return prev;

      // 1. Récupérer le post-it existant
      const existingPost = prev.posts[postId];
      if (!existingPost) {
        console.error(`Post with ID ${postId} not found.`);
        return prev;
      }

      const updatedPost: Post = {
        ...existingPost, 
        id: postId, 
        title,
        description,
        author,
        color,
      };

      return {
        ...prev,
        posts: {
          ...prev.posts,
          [postId]: updatedPost,
        },
      };
    });
  };
  const deletePost = (postId: string) => {
    setData((prev) => {
      if (!prev) return prev;
      const { [postId]: _, ...posts } = prev.posts;
      const tables = Object.fromEntries(
        Object.entries(prev.tables).map(([tid, t]) => [
          tid,
          { ...t, postIds: t.postIds.filter((id) => id !== postId) },
        ])
      );
      return { ...prev, posts, tables };
    });
  };

  const updateData = (updater: (prev: DataType) => DataType) => {
    setData((prev) => (prev ? updater(prev) : prev));
  };

  // Gestion du drag & drop
  const onDragEnd = (result: any) => {
    if (!data) return;
    const { source, destination, draggableId } = result;
    if (!destination) return;

    const start = data.tables[source.droppableId];
    const finish = data.tables[destination.droppableId];
    if (start === finish) {
      const newPostIds = Array.from(start.postIds);
      newPostIds.splice(source.index, 1);
      newPostIds.splice(destination.index, 0, draggableId);
      updateData((prev) => ({
        ...prev,
        tables: { ...prev.tables, [start.id]: { ...start, postIds: newPostIds } },
      }));
      return;
    }
    const startPostIds = Array.from(start.postIds);
    startPostIds.splice(source.index, 1);
    const finishPostIds = Array.from(finish.postIds);
    finishPostIds.splice(destination.index, 0, draggableId);
    updateData((prev) => ({
      ...prev,
      tables: {
        ...prev.tables,
        [start.id]: { ...start, postIds: startPostIds },
        [finish.id]: { ...finish, postIds: finishPostIds },
      },
    }));
  };

  return (
    <BoardContext.Provider value={{ data, addTable, deleteTable, addPost, editPost, deletePost, updateData, onDragEnd, updateTableTitle }}>
      {children}
    </BoardContext.Provider>
  );
};

export const useBoard = () => {
  const context = useContext(BoardContext);
  if (!context) throw new Error("useBoard must be used inside a BoardProvider");
  return context;
};
