import RecoilProvider from "../components/RecoilProvider";

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <RecoilProvider>{children}</RecoilProvider>
      </body>
    </html>
  );
}
