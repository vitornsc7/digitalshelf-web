import { PiArrowLeft, PiShieldCheck } from "react-icons/pi";
import Logo from "../components/Logo";

const UPDATED_AT = "7 de dezembro de 2026";
const CONTACT_EMAIL = "";

const LINK = "text-olive-300 underline decoration-olive-600 underline-offset-2 hover:text-white";

function Section({ title, children }) {
  return (
    <section className="border-b border-olive-800 py-6 last:border-b-0">
      <h2 className="mb-3 text-sm font-bold uppercase tracking-widest text-olive-300">{title}</h2>
      <div className="space-y-3 text-sm leading-relaxed text-olive-400 [&_li]:ml-5 [&_li]:list-disc [&_li]:pl-1 [&_strong]:font-semibold [&_strong]:text-olive-200 [&_ul]:space-y-1.5">
        {children}
      </div>
    </section>
  );
}

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-10">
      <div className="mb-10 flex items-center justify-between gap-4">
        <a href="/" className="outline-none">
          <Logo />
        </a>
        <a href="/" className="flex items-center gap-2 text-sm text-olive-400 transition-colors hover:text-white">
          <PiArrowLeft /> Voltar à estante
        </a>
      </div>

      <header className="mb-4 border-b border-olive-800 pb-6">
        <div className="mb-2 flex items-center gap-3">
          <PiShieldCheck className="text-2xl text-olive-400" />
          <h1 className="text-2xl font-bold text-white">Política de privacidade</h1>
        </div>
        <p className="text-sm text-olive-500">
          Como o DigitalShelf (site, app Android e programa para computador) trata os seus dados, conforme a Lei
          Geral de Proteção de Dados (Lei nº 13.709/2018). Última atualização: {UPDATED_AT}.
        </p>
      </header>

      <Section title="Resumo">
        <p>
          O DigitalShelf <strong>não tem servidores que recebam ou guardem os seus dados</strong>. A estante, as
          capas e os livros ficam no <strong>seu</strong> OneDrive, e o restante fica só no seu navegador ou aparelho.
          Não usamos anúncios, rastreadores, cookies de terceiros nem ferramentas de análise.
        </p>
      </Section>

      <Section title="O que o app acessa no seu OneDrive">
        <p>Ao entrar com a conta Microsoft, você autoriza o DigitalShelf a:</p>
        <ul>
          <li>
            <strong>Ler e gravar arquivos</strong> (permissão Files.ReadWrite): para listar as pastas, ler os livros e
            salvar a estante. O app só lê e grava na pasta das obras que você escolher, incluindo a subpasta
            .digitalshelf, onde ficam o arquivo estante.json e as capas.
          </li>
          <li>
            <strong>Ver o seu nome e e-mail</strong> (permissão User.Read): para mostrar qual conta está conectada.
          </li>
          <li>
            <strong>Continuar conectado</strong> (permissão offline_access): para não pedir o login a cada uso.
          </li>
        </ul>
        <p>
          A Microsoft pede a sua autorização para essas permissões na primeira vez que você entra. A permissão de
          arquivos vale tecnicamente para todo o OneDrive, porque é assim que a Microsoft a oferece, mas o
          DigitalShelf não abre nada fora da pasta escolhida.
        </p>
      </Section>

      <Section title="O que fica no seu navegador ou aparelho">
        <ul>
          <li>As chaves de acesso da Microsoft que mantêm você conectado.</li>
          <li>O nome e o e-mail da conta, e a pasta escolhida.</li>
          <li>Uma cópia da estante e das capas, para abrir mais rápido.</li>
          <li>As suas preferências, como o tema.</li>
          <li>
            No app Android: os livros que você baixa, o progresso e o tempo de leitura, e os ajustes do leitor.
          </li>
          <li>
            No programa para computador: a estante fica na própria pasta das obras, no seu computador, e o programa
            não usa o OneDrive.
          </li>
        </ul>
        <p>Essas informações não são enviadas ao DigitalShelf nem a ninguém.</p>
      </Section>

      <Section title="Com quem os dados são compartilhados">
        <ul>
          <li>
            <strong>Microsoft</strong>, para o login e o acesso ao OneDrive. Esse tratamento segue a{" "}
            <a className={LINK} href="https://privacy.microsoft.com/pt-br/privacystatement" target="_blank" rel="noreferrer">
              Declaração de Privacidade da Microsoft
            </a>
            .
          </li>
          <li>
            <strong>Hospedagem do site</strong> (Azure Static Web Apps, da Microsoft). Como qualquer site, o provedor
            recebe dados técnicos de acesso, como o endereço IP, para entregar as páginas e o APK. O app Android
            também consulta o site para saber se há atualização.
          </li>
        </ul>
        <p>Os seus dados não são vendidos, compartilhados com anunciantes nem usados para outra finalidade.</p>
      </Section>

      <Section title="Finalidade e base legal">
        <p>
          Os dados são usados só para fazer o DigitalShelf funcionar: mostrar e editar a sua estante, ler os seus
          livros e calcular as suas estatísticas. A base legal é a execução do serviço que você pediu ao usar o app e
          o consentimento que você dá ao entrar com a conta Microsoft.
        </p>
      </Section>

      <Section title="Como apagar os seus dados e revogar o acesso">
        <ul>
          <li>
            <strong>Sair:</strong> em Ajustes, o botão Sair apaga as chaves de acesso e a conta deste navegador ou
            aparelho.
          </li>
          <li>
            <strong>Apagar o que ficou guardado:</strong> no navegador, limpe os dados do site; no Android,
            desinstale o app ou limpe os dados dele.
          </li>
          <li>
            <strong>Revogar a permissão:</strong> remova o DigitalShelf em{" "}
            <a className={LINK} href="https://account.live.com/consent/Manage" target="_blank" rel="noreferrer">
              account.live.com/consent/Manage
            </a>
            . A partir daí o app não acessa mais o seu OneDrive.
          </li>
          <li>
            <strong>Apagar a estante:</strong> apague a pasta .digitalshelf dentro da pasta das obras no OneDrive.
          </li>
        </ul>
      </Section>

      <Section title="Seus direitos">
        <p>
          A LGPD garante a você confirmar o tratamento, acessar, corrigir, apagar e saber com quem os seus dados são
          compartilhados, entre outros direitos. Como os dados ficam no seu OneDrive e no seu aparelho, você exerce a
          maior parte desses direitos diretamente, pelos passos acima.
        </p>
        {CONTACT_EMAIL && (
          <p>
            Para dúvidas ou pedidos sobre privacidade, escreva para{" "}
            <a className={LINK} href={`mailto:${CONTACT_EMAIL}`}>
              {CONTACT_EMAIL}
            </a>
            .
          </p>
        )}
      </Section>

      <Section title="Mudanças nesta política">
        <p>
          Se o DigitalShelf passar a tratar dados de outra forma, esta página será atualizada antes, com a nova data
          no topo.
        </p>
      </Section>
    </main>
  );
}
