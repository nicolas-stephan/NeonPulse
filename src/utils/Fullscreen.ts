export function toggleFullscreen(element: HTMLElement) {
    if (!document.fullscreenElement)
        element
            .requestFullscreen()
            .catch(err => console.error(`Error attempting to enable fullscreen: ${err.message}`));
    else
        document.exitFullscreen?.();
}