import type { Metadata, Viewport } from "next";
import Image from "next/image";
import Link from "next/link";
import { eras } from "@/journey/palette";
import styles from "./not-found.module.css";

export const metadata: Metadata = { title: "Page not found" };

export const viewport: Viewport = { themeColor: eras.red.ink };

export default function NotFound() {
  return (
    <main className={styles.page}>
      <h1 className={styles.year}>30,000,000</h1>
      <div className={styles.words}>
        <p>You&rsquo;ve gone too far, and this page doesn&rsquo;t exist.</p>
        <Link href="/">Go back to the start</Link>
      </div>
      <Image className={styles.crab} src="/plates/crab.webp" alt="" width={1100} height={729} sizes="(max-width: 48rem) 100vw, 48rem" preload />
    </main>
  );
}
