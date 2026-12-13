import React, { useRef, useEffect, useCallback } from 'react';
import { useReducedMotion } from 'framer-motion';

/**
 * Tilt3DCard
 * GPU-composited in-place 3D perspective card wrapper.
 * - Uses requestAnimationFrame + direct DOM style updates (zero React re-renders per move).
 * - Rotates subtly around center (rotateX / rotateY) on hover, pointer move, or tap
 *   without shifting the card's grid position or causing scroll jitter.
 */
export default function Tilt3DCard({
  children,
  className = '',
  style = {},
  maxTilt = 7,
  glareOpacity = 0.18,
  glareColor = 'rgba(0, 212, 255, 0.35)',
  as: Component = 'div',
  disabled = false,
  ...rest
}) {
  const cardRef = useRef(null);
  const glareRef = useRef(null);
  const rafRef = useRef(null);
  const shouldReduceMotion = useReducedMotion();
  const isDisabled = disabled || shouldReduceMotion;

  useEffect(() => {
    return () => {
      if (rafRef.current !== null && typeof window !== 'undefined' && typeof window.cancelAnimationFrame === 'function') {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const applyTilt = useCallback(
    (clientX, clientY, scale = 1.012) => {
      if (isDisabled || !cardRef.current) return;
      const el = cardRef.current;
      const rect = el.getBoundingClientRect();
      if (!rect || rect.width === 0 || rect.height === 0) return;

      const relX = Math.min(Math.max((clientX - rect.left) / rect.width, 0), 1);
      const relY = Math.min(Math.max((clientY - rect.top) / rect.height, 0), 1);

      const rotateY = ((relX - 0.5) * 2 * maxTilt).toFixed(2);
      const rotateX = (((0.5 - relY) * 2) * maxTilt).toFixed(2);

      if (rafRef.current !== null && typeof window !== 'undefined' && typeof window.cancelAnimationFrame === 'function') {
        window.cancelAnimationFrame(rafRef.current);
      }

      const updateStyles = () => {
        if (!cardRef.current) return;
        cardRef.current.style.transition = 'transform 90ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 200ms ease';
        cardRef.current.style.transform = `perspective(950px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(${scale}, ${scale}, 1)`;
        if (glareRef.current) {
          glareRef.current.style.opacity = String(glareOpacity);
          glareRef.current.style.background = `radial-gradient(280px circle at ${(relX * 100).toFixed(1)}% ${(relY * 100).toFixed(1)}%, ${glareColor}, transparent 72%)`;
        }
      };

      if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
        rafRef.current = window.requestAnimationFrame(updateStyles);
      } else {
        updateStyles();
      }
    },
    [glareColor, glareOpacity, isDisabled, maxTilt]
  );

  const resetTilt = useCallback(() => {
    if (!cardRef.current) return;
    if (rafRef.current !== null && typeof window !== 'undefined' && typeof window.cancelAnimationFrame === 'function') {
      window.cancelAnimationFrame(rafRef.current);
    }
    cardRef.current.style.transition = 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 250ms ease';
    cardRef.current.style.transform = 'perspective(950px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
    if (glareRef.current) {
      glareRef.current.style.opacity = '0';
    }
  }, []);

  const handlePointerMove = (e) => {
    if (isDisabled) return;
    applyTilt(e.clientX, e.clientY, 1.012);
    rest.onPointerMove?.(e);
  };

  const handlePointerDown = (e) => {
    if (isDisabled) return;
    applyTilt(e.clientX, e.clientY, 1.005);
    rest.onPointerDown?.(e);
  };

  const handlePointerLeave = (e) => {
    resetTilt();
    rest.onPointerLeave?.(e);
  };

  return (
    <Component
      ref={cardRef}
      {...rest}
      onPointerMove={handlePointerMove}
      onPointerDown={handlePointerDown}
      onPointerLeave={handlePointerLeave}
      onPointerCancel={handlePointerLeave}
      onMouseLeave={handlePointerLeave}
      data-tilt-3d="true"
      className={`relative [transform-style:preserve-3d] ${className}`}
      style={{
        transform: 'perspective(950px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)',
        willChange: isDisabled ? 'auto' : 'transform',
        ...style,
      }}
    >
      {/* Dynamic 3D Specular Sheen Layer */}
      {!isDisabled && (
        <div
          ref={glareRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-200 z-20"
        />
      )}
      {children}
    </Component>
  );
}
