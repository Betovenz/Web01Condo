import { useLayoutEffect, useRef } from 'react';

export const railCopies = ['before', 'main', 'after'] as const;
type Direction = -1 | 1;

export function useLoopingRail<Group extends HTMLElement>(itemCount: number, stepOnSwipe = false) {
  const trackRef = useRef<HTMLDivElement>(null);
  const groupRef = useRef<Group>(null);
  const moveRef = useRef<(direction: Direction) => void>(() => {});

  useLayoutEffect(() => {
    const track = trackRef.current;
    const group = groupRef.current;
    if (!track || !group) return;

    let cycleWidth = group.getBoundingClientRect().width;
    let moving = false;
    let settleTimer: number | undefined;
    let swipe: { pointerId: number; x: number; y: number } | null = null;
    const pending: Direction[] = [];

    function moveNext() {
      if (!track || !cycleWidth || moving) return;
      const direction = pending.shift();
      if (direction === undefined) return;
      const step = cycleWidth / itemCount;
      const next = (Math.round(track.scrollLeft / step) + direction) * step;
      moving = true;
      track.scrollTo({
        left: next,
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
      });
    }

    function settle() {
      if (!track || !group || !cycleWidth) return;
      const position = track.scrollLeft;
      // Translate by one exact copy after scrolling stops so the visible cards stay in place.
      if (!group.contains(document.activeElement)) {
        if (position < cycleWidth - 1) track.scrollLeft = position + cycleWidth;
        else if (position >= cycleWidth * 2 - 1) track.scrollLeft = position - cycleWidth;
      }
      moving = false;
      moveNext();
    }

    function scheduleSettle() {
      window.clearTimeout(settleTimer);
      settleTimer = window.setTimeout(settle, 140);
    }

    function clearQueuedMoves() {
      pending.length = 0;
      moving = false;
    }

    function queueMove(direction: Direction) {
      pending.push(direction);
      moveNext();
    }

    function startSwipe(event: PointerEvent) {
      if (stepOnSwipe && event.pointerType === 'touch') {
        if (event.isPrimary) swipe = { pointerId: event.pointerId, x: event.clientX, y: event.clientY };
        return;
      }
      clearQueuedMoves();
    }

    function trackSwipe(event: PointerEvent) {
      if (!track || !group || swipe?.pointerId !== event.pointerId) return;
      const distance = Math.abs(event.clientX - swipe.x);
      if (distance < 12 || distance <= Math.abs(event.clientY - swipe.y) || track.hasPointerCapture(event.pointerId)) return;

      // Send the release to the rail once the gesture is horizontal so it cannot activate a card.
      track.setPointerCapture(event.pointerId);
      const focused = document.activeElement;
      if (focused instanceof HTMLElement && group.contains(focused)) focused.blur();
    }

    function finishSwipe(event: PointerEvent) {
      if (!track || swipe?.pointerId !== event.pointerId) return;
      const distance = event.clientX - swipe.x;
      const verticalDistance = Math.abs(event.clientY - swipe.y);
      swipe = null;
      if (track.hasPointerCapture(event.pointerId) && Math.abs(distance) >= 24 && Math.abs(distance) > verticalDistance) {
        queueMove(distance < 0 ? 1 : -1);
      }
    }

    function cancelSwipe(event: PointerEvent) {
      if (swipe?.pointerId === event.pointerId) swipe = null;
    }

    const hasScrollEnd = 'onscrollend' in track;
    const settleEvent = hasScrollEnd ? 'scrollend' : 'scroll';
    const settleHandler = hasScrollEnd ? settle : scheduleSettle;
    track.scrollLeft = cycleWidth;
    track.addEventListener(settleEvent, settleHandler);
    track.addEventListener('pointerdown', startSwipe, { passive: true });
    track.addEventListener('wheel', clearQueuedMoves, { passive: true });
    if (stepOnSwipe) {
      track.addEventListener('pointermove', trackSwipe);
      track.addEventListener('pointerup', finishSwipe);
      track.addEventListener('pointercancel', cancelSwipe);
    }
    const resize = new ResizeObserver(() => {
      const nextWidth = group.getBoundingClientRect().width;
      if (nextWidth <= 0 || nextWidth === cycleWidth) return;
      const position = cycleWidth > 0 ? track.scrollLeft / cycleWidth : 1;
      clearQueuedMoves();
      cycleWidth = nextWidth;
      track.scrollLeft = position * cycleWidth;
    });
    resize.observe(group);
    moveRef.current = queueMove;

    return () => {
      moveRef.current = () => {};
      window.clearTimeout(settleTimer);
      track.removeEventListener(settleEvent, settleHandler);
      track.removeEventListener('pointerdown', startSwipe);
      track.removeEventListener('wheel', clearQueuedMoves);
      track.removeEventListener('pointermove', trackSwipe);
      track.removeEventListener('pointerup', finishSwipe);
      track.removeEventListener('pointercancel', cancelSwipe);
      resize.disconnect();
    };
  }, [itemCount, stepOnSwipe]);

  return { trackRef, groupRef, move: (direction: Direction) => moveRef.current(direction) };
}
