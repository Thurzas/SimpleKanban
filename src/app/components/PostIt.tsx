import { Draggable } from "react-beautiful-dnd";
import styles from "../styles/PostIt.module.css";
import { type Ref, type JSX, type ClassAttributes, type HTMLAttributes, useRef, useEffect } from "react";
import gsap from "gsap";
import React from "react";

export interface Post {
  id: string;
  title: string;
  description: string;
  author: string;
  color: string;
  pinColor: string; 
}

interface PostItProps {
  post: Post;
  index: number;
  deletePost: (id: string) => void;
}

/**
 * wrapper pour les postits (animation gsap)
 */
const PostItInner: React.FC<{ isDragging: boolean; children: React.ReactNode }> = ({ isDragging, children }) => {
  const innerRef = useRef<HTMLDivElement | null>(null);
  const pinRef = useRef<HTMLDivElement | null>(null);
  const liftTween = useRef<gsap.core.Tween | null>(null);
  const pinTween = useRef<gsap.core.Tween | null>(null);

  useEffect(() => {
    const el = innerRef.current;
    const pin = pinRef.current;
    if (!el || !pin) return;

    liftTween.current?.kill();
    pinTween.current?.kill();

    if (isDragging) {
      // 💨 LIFT animation
      liftTween.current = gsap.to(el, {
        scale: 1.3,
        y: -8,
        boxShadow: "0 12px 30px rgba(0,0,0,0.28)",
        zIndex: 2000,
        duration: 0.18,
        ease: "power2.out",
        overwrite: true
      });

      // 📍 Pin “unpin” animation
      pinTween.current = gsap.to(pin, {
        y: -600,
        rotation: -25,
        boxShadow: "0 6px 10px rgba(0,0,0,0.25)",
        transformOrigin: "center bottom",
        duration: .45,
        ease: "power2.out"
      });
    } else {
      // 🪶 Drop animation
      liftTween.current = gsap.to(el, {
        scale: 1,
        y: 0,
        boxShadow: "0 2px 6px rgba(0,0,0,0.12)",
        zIndex: 0,
        duration: 0.22,
        ease: "power3.out",
        overwrite: true
      });

      // 📍 Pin “replant” animation (with bounce)
      pinTween.current = gsap.to(pin, {
        y: 0,
        rotation: 0,
        boxShadow: "0 2px 4px rgba(0,0,0,0.3)",
        transformOrigin: "center bottom",
        duration: 0.45,
        ease: "bounce.out"
      });
    }

    return () => {
      liftTween.current?.kill();
      pinTween.current?.kill();
    };
  }, [isDragging]);

  // On injecte la ref de la pin dans children
  return (
    <div ref={innerRef} className={styles.innerCard}>
      {React.Children.map(children, (child) => {
        if (
          React.isValidElement(child) &&
          (child as any).type === "div" &&
          (child as any).props.className?.includes(styles.postIt)
        ) {
          // clone le composant pour y injecter la ref sur la pin
          const clonedChildren = React.Children.map(
            (child as any).props.children,
            (c: any) =>
              React.isValidElement(c) && c.props.className?.includes(styles.pin)
                ? React.cloneElement(c, { ref: pinRef })
                : c
          );
          return React.cloneElement(child as any, { children: clonedChildren });
        }
        return child;
      })}
    </div>
  );
};

const PostIt = ({ post, index, deletePost }:PostItProps) => {
  return (
    <Draggable draggableId={post.id} index={index}>
      {(provided: {
        innerRef: Ref<HTMLDivElement> | undefined;
        draggableProps: JSX.IntrinsicAttributes & ClassAttributes<HTMLDivElement> & HTMLAttributes<HTMLDivElement>;
        dragHandleProps: JSX.IntrinsicAttributes & ClassAttributes<HTMLDivElement> & HTMLAttributes<HTMLDivElement>;
      }, snapshot: { isDragging: boolean; }) => (
        // outer container receives draggable props & ref (react-beautiful-dnd will inject transform here)
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          // don't animate this outer div; GSAP will animate innerCard
          className={styles.draggableOuter}
        >
          {/* Animated inner */}
          <PostItInner isDragging={!!snapshot.isDragging}>
            <div className={`${styles.postIt} ${styles[post.color]}`}>
              <div className={`${styles.pin} ${styles[post.pinColor]}`} />
              <h3 className={styles.title}>{post.title}</h3>
              <p className={styles.description}>{post.description}</p>
              <span className={styles.author}>Auteur : {post.author}</span>

              <div className={styles.actions}>
                <button
                  type="button"
                  onClick={() => {
                    if (confirm("Supprimer ce post-it ?")) deletePost(post.id);
                  }}
                  aria-label="Supprimer le post-it"
                >
                  🗑️
                </button>
              </div>
            </div>
          </PostItInner>
        </div>
      )}
    </Draggable>
  );
};

export default PostIt;
