import { PiChartBarDuotone } from "react-icons/pi";
import { PageHeader } from "../components/layout";
import PageLoader from "../components/PageLoader";
import StatsBoard from "../components/StatsBoard";
import { Button, EmptyState } from "../components/ui";
import { useShelf } from "../lib/store";

export default function StatsPage({ onSetup }) {
  const { shelf, loading } = useShelf();

  return (
    <>
      <PageHeader title="Estatísticas" />
      {shelf ? (
        <StatsBoard comics={shelf.comics} />
      ) : loading ? (
        <PageLoader />
      ) : (
        <EmptyState icon={PiChartBarDuotone} title="Sem estante">
          <p className="mb-5">Conecte o OneDrive e escolha a pasta das obras para ver as estatísticas.</p>
          <Button onClick={onSetup}>Abrir os ajustes</Button>
        </EmptyState>
      )}
    </>
  );
}
