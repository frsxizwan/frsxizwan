import { Board } from "@/components/board/board";

/** Without JavaScript there is no light sequence and no dialogs: show the room lit without the cupboard, which is all dialogs, and the plain page is one click away. */
const noScript = ".b-cover,.b-dim{display:none}.b-light{opacity:1!important}.b-late{opacity:1!important;translate:none!important}.c-view,.b-tostickers{display:none!important}";

export default function Home() {
  return (
    <>
      <noscript>
        <style>{noScript}</style>
      </noscript>
      <Board />
    </>
  );
}
