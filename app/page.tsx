import { About } from "@/components/menu/About";
import { CommandBar } from "@/components/menu/CommandBar";
import { Contact } from "@/components/menu/Contact";
import { CornerReceipt } from "@/components/menu/CornerReceipt";
import { Cover } from "@/components/menu/Cover";
import { Experience } from "@/components/menu/Experience";
import { MenuProvider } from "@/components/menu/MenuProvider";
import { Projects } from "@/components/menu/Projects";
import { TableEffects } from "@/components/menu/TableEffects";

export default function Home() {
  return (
    <MenuProvider>
      <main id="main" tabIndex={-1} className="table-top">
        <Cover />
        <About />
        <Experience />
        <Projects />
        <Contact />
      </main>
      <CornerReceipt />
      <CommandBar />
      <TableEffects />
    </MenuProvider>
  );
}
