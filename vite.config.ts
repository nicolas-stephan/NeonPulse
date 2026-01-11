/// <reference types="vitest" />
import { defineConfig } from 'vite';
import { VitestMarkdownReporter } from "vitest-markdown-reporter";

export default defineConfig({
    base: './',
    test: {
        reporters: [
            "default",
            new VitestMarkdownReporter({ title: "My Test Report" }),
        ],
        outputFile: {
            markdown: "bench-report.md",
        },
    },
});