import React from "react";
import ReactDOM from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "@fontsource/cinzel-decorative/400.css";
import "@fontsource/cinzel-decorative/700.css";
import "@fontsource/cinzel/400.css";
import "@fontsource/cinzel/600.css";
import "@fontsource/marcellus/400.css";
// Used by single themes. Browsers fetch a font only when a page shows it.
import "@fontsource/great-vibes/400.css";
import "@fontsource/cormorant-garamond/400.css";
import "@fontsource/limelight/400.css";
import "@fontsource/italiana/400.css";
import "@fontsource/cormorant-upright/600.css";
import "@fontsource/parisienne/400.css";
import "@fontsource/shrikhand/400.css";
import "@fontsource/delius-swash-caps/400.css";
import "@fontsource/berkshire-swash/400.css";
import "@fontsource/yatra-one/400.css";
import "@fontsource/pinyon-script/400.css";
import "@fontsource/rakkas/400.css";
import "@fontsource/rozha-one/400.css";
import "@fontsource/chonburi/400.css";
import "@fontsource/modak/400.css";
import "@fontsource/tangerine/700.css";
import "@fontsource/aref-ruqaa/700.css";
import "@fontsource/monoton/400.css";
import "@fontsource/federo/400.css";
import "@fontsource/graduate/400.css";
import "@fontsource/abril-fatface/400.css";
import "@fontsource/pacifico/400.css";
import "@fontsource/special-elite/400.css";
import "@fontsource/bodoni-moda/500-italic.css";
import "@fontsource/yeseva-one/400.css";
import "@fontsource/caprasimo/400.css";
import "@fontsource/alegreya-sans/500.css";
import "@fontsource/alegreya-sans/700.css";
import "@/index.css";
import App from "@/App";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      refetchOnWindowFocus: false,
    },
  },
});

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  </React.StrictMode>,
);
