import Portfolio from '@/components/Portfolio';
import { glyphs } from '@/lib/icons';

export default function Page() {
  return <Portfolio glyphs={glyphs()} />;
}
