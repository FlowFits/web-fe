import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata = {
  title: "FlowFits | Trainer Studio",
  description: "Program latihan dan nutrisi yang lebih terarah.",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="id"
      className={`${jakarta.variable} ${jetbrains.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#101213] text-white selection:bg-[#12E6DF]/25 selection:text-[#12E6DF]">
        {children}
        <Toaster
          theme="dark"
          position="top-right"
          richColors
          toastOptions={{
            style: {
              background: "#181B1D",
              border: "1px solid rgba(255,255,255,0.12)",
              color: "#FFFFFF",
              borderRadius: "14px",
            },
          }}
        />
      </body>
    </html>
  );
}
