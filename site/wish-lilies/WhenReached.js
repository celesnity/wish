import { Fragment as _Fragment, jsx as _jsx } from "react/jsx-runtime";
import { useEffect, useRef, useState } from "react";
/**
 * Holds a figure back until the reader has scrolled to it.
 *
 * A plate starts drawing as soon as its edge comes near the screen, and is
 * done in about two seconds. Under a letter this short that is while the
 * letter is still being read, so the plant was grown before anyone saw it.
 * Here the plate is only set once half of it is on the page. An empty box of
 * the same size keeps its place, so nothing moves when it arrives.
 */
export default function WhenReached({ label, children, }) {
    const box = useRef(null);
    const [reached, setReached] = useState(false);
    useEffect(() => {
        const el = box.current;
        if (!el)
            return;
        const io = new IntersectionObserver((es) => {
            if (es.some((e) => e.isIntersecting)) {
                setReached(true);
                io.disconnect();
            }
        }, { threshold: 0.5 });
        io.observe(el);
        return () => io.disconnect();
    }, []);
    if (reached)
        return _jsx(_Fragment, { children: children });
    return _jsx("div", { className: "fig", ref: box, role: "img", "aria-label": label });
}
