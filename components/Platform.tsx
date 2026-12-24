import { platform, type Tool } from '@/lib/content';
import { glyph } from '@/lib/icons';

function Icon({ name, color }: { name: string; color?: string }) {
  const { viewBox, body } = glyph(name);
  return <svg viewBox={viewBox} style={color ? { color } : undefined} aria-hidden="true" dangerouslySetInnerHTML={{ __html: body }} />;
}

const Tools = ({ tools }: { tools: Tool[] }) => (
  <ul className="tools">
    {tools.map(({ name, icon, color }) => (
      <li key={name}>
        {icon && <Icon name={icon} color={color} />}
        {name}
      </li>
    ))}
  </ul>
);

/** Lines that meet: one from each source into the pipe or, turned round, one out to each use. */
function Fan({ ways, out }: { ways: number; out?: boolean }) {
  const lines = Array.from({ length: ways }, (_, i) => {
    const y = ((i + 0.5) / ways) * 100;
    return out ? `M0 50C50 50 50 ${y} 100 ${y}` : `M0 ${y}C50 ${y} 50 50 100 50`;
  });
  return (
    <svg className="fan" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      {lines.map((d) => (
        <path key={d} d={d} />
      ))}
      {lines.map((d) => (
        <path key={'dots' + d} className="fan__dots" d={d} />
      ))}
    </svg>
  );
}

/** Screen 3: the healthcare lakehouse as a diagram. Five kinds of data come together, are refined from
    bronze to gold (the line takes the colour of the layer it has been through) and fan out to what
    uses them, over the practices that run under every stage. Left to right on a wide screen, top to
    bottom on a narrow one, from the same markup (globals.css). Rendered on the server: it needs no
    script. */
export default function Platform() {
  const { title, intro, sources, ingest, refine, model, serve, rails } = platform;
  return (
    <section className="page page--platform" id="platform" data-page aria-labelledby="platform-title">
      <div className="page__inner">
        <h2 id="platform-title" className="title reveal">
          {title}
        </h2>
        <p className="lede reveal">{intro}</p>

        <ol className="flow reveal">
          <li className="stage stage--sources">
            <h3>Sources</h3>
            <div className="stage__track">
              <span className="node node--narrow">
                <Icon name="ph:database-fill" />
              </span>
              <ul className="ports">
                {sources.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
              <Fan ways={sources.length} />
            </div>
          </li>

          <li className="stage stage--ingest">
            <h3>{ingest.name}</h3>
            <div className="stage__track">
              <span className="node">
                <Icon name="ph:arrows-merge-fill" />
              </span>
            </div>
            <Tools tools={ingest.tools} />
            <p>{ingest.text}</p>
          </li>

          <li className="stage stage--refine">
            <h3>{refine.name}</h3>
            <ol className="stage__track layers">
              {refine.layers.map((layer) => (
                <li key={layer.id} data-layer={layer.id}>
                  <span className="medal" />
                  <strong>{layer.name}</strong>
                  <span>{layer.note}</span>
                </li>
              ))}
            </ol>
            <Tools tools={refine.tools} />
            <p>{refine.text}</p>
          </li>

          <li className="stage stage--model">
            <h3>{model.name}</h3>
            <div className="stage__track">
              <span className="node">
                <Icon name="ph:cube-fill" />
              </span>
            </div>
            <Tools tools={model.tools} />
            <p>{model.text}</p>
          </li>

          <li className="stage stage--serve">
            <h3>{serve.name}</h3>
            <div className="stage__track">
              <span className="node node--narrow">
                <Icon name="ph:share-network-fill" />
              </span>
              <Fan ways={serve.outputs.length} out />
              <ul className="outputs">
                {serve.outputs.map((o) => (
                  <li key={o.name}>
                    <strong>{o.name}</strong>
                    <Tools tools={o.tools} />
                  </li>
                ))}
              </ul>
            </div>
            <p>{serve.text}</p>
          </li>
        </ol>

        <h3 className="sr-only">Under every stage</h3>
        <dl className="rails reveal">
          {rails.map((r) => (
            <div key={r.name}>
              <dt>{r.name}</dt>
              <dd>{r.text}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
