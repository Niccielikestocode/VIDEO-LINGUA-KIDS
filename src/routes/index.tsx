import { createFileRoute } from "@tanstack/react-router";
import { Classroom } from "../components/Classroom";

export const Route = createFileRoute("/")({ component: Classroom });
