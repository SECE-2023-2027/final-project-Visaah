import "./globals.css"

export const metadata = {
  title: "Visual Diary",
  description: "Capture your moments and memories in a beautiful visual diary",
    generator: 'v0.dev'
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
