/// <reference types="vite/client" />
import { RouterProvider } from "@tanstack/solid-router";
import { render } from "solid-js/web";
import { router } from "./router";
import "./styles.css";

const root = document.getElementById("root");
if (root) render(() => <RouterProvider router={router} />, root);
