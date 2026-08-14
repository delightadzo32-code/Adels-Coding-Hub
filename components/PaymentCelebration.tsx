"use client";

import { CSSProperties, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, X } from "lucide-react";

type Approval = {
  paymentId: string;
  courseTitle: string;
  learnerName: string;
};

export function PaymentCelebration({ approval }: { approval: Approval | null }) {
  const router = useRouter();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => router.refresh(), 15_000);
    return () => window.clearInterval(timer);
  }, [router]);

  useEffect(() => {
    if (!approval) return;
    const storageKey = `adels-payment-celebrated-${approval.paymentId}`;
    if (window.localStorage.getItem(storageKey)) return;
    window.localStorage.setItem(storageKey, "true");
    setVisible(true);
  }, [approval]);

  if (!approval || !visible) return null;

  return <div className="celebration-layer" role="dialog" aria-modal="true" aria-labelledby="celebration-title">
    <div className="confetti" aria-hidden="true">{Array.from({ length: 42 }, (_, index) => <i key={index} style={{
      "--confetti-x": `${(index * 37) % 100}%`,
      "--confetti-delay": `${(index % 9) * -0.17}s`,
      "--confetti-duration": `${2.5 + (index % 5) * 0.22}s`,
      "--confetti-color": ["#755ca6", "#efb6cf", "#ffc83d", "#17a98a", "#2776cf"][index % 5],
      "--confetti-rotation": `${(index * 47) % 180}deg`,
    } as CSSProperties}/>)}</div>
    <div className="celebration-card">
      <button className="celebration-close" type="button" onClick={() => setVisible(false)} aria-label="Close congratulations"><X size={19}/></button>
      <span className="celebration-icon"><CheckCircle2 size={31}/></span>
      <span className="eyebrow">Payment approved</span>
      <h2 id="celebration-title">Congratulations!</h2>
      <p><b>{approval.learnerName}</b> is now enrolled in <b>{approval.courseTitle}</b>. The learning journey can begin.</p>
      <button className="button" type="button" onClick={() => setVisible(false)}>Continue to dashboard</button>
    </div>
  </div>;
}
