import NavTurista from "@/components/NavTurista";

export default function LayoutTurista({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto min-h-screen max-w-xl pb-24">
      {children}
      <NavTurista />
    </div>
  );
}
