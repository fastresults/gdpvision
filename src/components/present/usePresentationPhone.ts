import { useEffect, useState } from "react";

/** Phone layout remains active after rotating a touch device to landscape. */
export function usePresentationPhone() {
  const [phone, setPhone] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(max-width: 767px), (max-height: 500px) and (pointer: coarse)");
    const update = () => setPhone(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return phone;
}