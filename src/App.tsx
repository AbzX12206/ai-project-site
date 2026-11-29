import Header from './components/Header';
import Hero from './components/Hero';
import Architecture from './components/Architecture';
import Topologies from './components/Topologies';
import Workbench from './components/Workbench';
import DataQuality from './components/DataQuality';
import Governance from './components/Governance';
import Footer from './components/Footer';
import { usePersistentState } from './hooks/usePersistentState';
import type { Topology } from './data/topologies';

const isTopo = (v: unknown): v is Topology['id'] => v === 'A' || v === 'B' || v === 'C';

export default function App() {
  const [topology, setTopology] = usePersistentState<Topology['id']>('qazai.topology', 'A', isTopo);
  return (
    <>
      <Header />
      <main id="main">
        <Hero />
        <Architecture />
        <Topologies active={topology} setActive={setTopology} />
        <Workbench />
        <DataQuality />
        <Governance topology={topology} />
      </main>
      <Footer />
    </>
  );
}
