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
import "@fontsource/alex-brush/400.css";
import "@fontsource/dancing-script/700.css";
import "@fontsource/cabin-sketch/700.css";
import "@fontsource/playball/400.css";
import "@fontsource/jost/400.css";
import "@fontsource/jost/500.css";
import "@fontsource/quicksand/600.css";
import "@fontsource/quicksand/700.css";
import "@fontsource/baloo-2/500.css";
import "@fontsource/baloo-2/700.css";
import "@fontsource/baloo-bhai-2/500.css";
import "@fontsource/baloo-bhai-2/700.css";
import "@fontsource/fredoka/400.css";
import "@fontsource/fredoka/500.css";
import "@fontsource/fredoka/600.css";
import "@fontsource/sniglet/800.css";
import "@fontsource/philosopher/400.css";
import "@fontsource/philosopher/700.css";
import "@fontsource/mukta/400.css";
import "@fontsource/mukta/600.css";
import "@fontsource/laila/500.css";
import "@fontsource/laila/700.css";
import "@fontsource/el-messiri/500.css";
import "@fontsource/el-messiri/700.css";
import "@fontsource/righteous/400.css";
import "@fontsource/josefin-sans/400.css";
import "@fontsource/josefin-sans/600.css";
import "@fontsource/patrick-hand/400.css";
import "@fontsource/yellowtail/400.css";
import "@fontsource/elsie-swash-caps/900.css";
import "@fontsource/cormorant-garamond/600.css";
import "@fontsource/cormorant-garamond/700.css";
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
