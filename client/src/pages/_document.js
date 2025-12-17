import { Html, Head, Main, NextScript } from "next/document";

export default function Document() {
  return (
    <Html lang="en">
      <Head>
        {/* Hive Keychain script */}
        <script
          src="https://cdn.jsdelivr.net/npm/hive-keychain-api@latest/dist/hive-keychain.min.js"
          async
        />
      </Head>
      <body className="antialiased">
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
