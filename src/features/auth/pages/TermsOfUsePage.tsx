import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

const articles = [
  {
    title: 'Art. 1º. Do objeto e da abrangência',
    paragraphs: [
      'Este termo estabelece as condições para acesso e utilização do Sistema de Gestão de Eventos (SGE-IFCE) por pessoas com perfil de aluno ou professor/servidor.',
      'O sistema oferece recursos de divulgação e gestão de eventos, inscrições, acompanhamento de presença e emissão ou consulta de certificados. Editais e regras específicos de cada evento continuam válidos e complementam estas condições.',
    ],
  },
  {
    title: 'Art. 2º. Do cadastro e da conta',
    paragraphs: [
      'A pessoa usuária deve fornecer informações verdadeiras, completas e atualizadas, utilizar um endereço de e-mail próprio e concluir a confirmação solicitada para ativar a conta.',
      'As credenciais são pessoais e não devem ser compartilhadas. A pessoa usuária é responsável pelas ações realizadas em sua conta e deve comunicar pelos canais institucionais qualquer suspeita de acesso não autorizado.',
    ],
  },
  {
    title: 'Art. 3º. Das regras comuns de utilização',
    paragraphs: [
      'A utilização do SGE-IFCE deve respeitar a legislação aplicável, as normas institucionais e os direitos das demais pessoas usuárias. É vedado tentar acessar contas, dados ou funções sem autorização, interferir no funcionamento do sistema ou inserir informações falsas ou conteúdo malicioso.',
      'A pessoa usuária deve conferir as informações antes de enviá-las e utilizar os dados acessados somente para as finalidades legítimas relacionadas às atividades do sistema.',
    ],
  },
  {
    title: 'Art. 4º. Das responsabilidades de alunos',
    paragraphs: [
      'Cabe ao aluno verificar os requisitos, prazos, vagas e demais condições informadas para cada evento. A inscrição fica sujeita à disponibilidade e às regras publicadas pelo responsável pela atividade.',
      'O aluno deve registrar sua participação pelos meios autorizados e observar os critérios de frequência e conclusão divulgados. A emissão de certificado depende do cumprimento desses critérios e da validação das informações correspondentes.',
    ],
  },
  {
    title: 'Art. 5º. Das responsabilidades de professores e servidores',
    paragraphs: [
      'Quem cadastra ou administra um evento deve manter corretos os dados de divulgação, informar alterações relevantes e utilizar as ferramentas de inscrição, presença e certificação de acordo com a finalidade acadêmica ou institucional da atividade.',
      'O responsável pelo evento deve tratar as informações dos participantes com confidencialidade e não divulgá-las fora das finalidades autorizadas.',
    ],
  },
  {
    title: 'Art. 6º. Da privacidade e do tratamento de dados',
    paragraphs: [
      'Os dados informados no cadastro e os registros de uso necessários à operação do sistema podem ser utilizados para autenticar contas, administrar eventos e inscrições, registrar presença, emitir certificados, prestar suporte, proteger a plataforma e manter registros de auditoria.',
      'O acesso a esses dados deve se limitar às pessoas e finalidades autorizadas, conforme as normas institucionais e a legislação aplicável. A pessoa usuária deve evitar inserir dados pessoais de terceiros em campos que não se destinem a essa finalidade.',
    ],
  },
  {
    title: 'Art. 7º. Da integridade e da segurança',
    paragraphs: [
      'Não é permitido falsificar presença ou certificados, contornar controles de acesso, automatizar ações de forma abusiva, prejudicar a disponibilidade do serviço ou utilizar o sistema para fraude, assédio ou violação de direitos.',
      'A instituição poderá registrar ações administrativas e técnicas relevantes para segurança, suporte e auditoria, com acesso restrito conforme as regras aplicáveis.',
    ],
  },
  {
    title: 'Art. 8º. Da disponibilidade do serviço',
    paragraphs: [
      'O SGE-IFCE pode passar por manutenção, atualização ou indisponibilidade temporária. Sempre que possível, mudanças que afetem atividades em andamento serão comunicadas pelos canais institucionais.',
      'A plataforma é ferramenta de apoio e não substitui comunicados oficiais, procedimentos institucionais ou os editais próprios dos eventos.',
    ],
  },
  {
    title: 'Art. 9º. Das medidas administrativas',
    paragraphs: [
      'O uso em desacordo com este termo ou com as normas institucionais poderá resultar em restrição ou suspensão de acesso, observados os procedimentos e as garantias aplicáveis. A desativação da conta pode impedir novos acessos e revogar sessões ativas.',
    ],
  },
  {
    title: 'Art. 10. Da aceitação e das atualizações',
    paragraphs: [
      'Ao marcar a opção de concordância no cadastro, a pessoa declara que leu e compreendeu estas condições. O texto poderá ser atualizado para refletir mudanças no serviço ou nas normas aplicáveis; a versão vigente ficará disponível nesta página.',
    ],
  },
];

export const TermsOfUsePage: React.FC = () => (
  <main className="min-h-screen bg-[#EDF1ED] px-4 py-6 sm:px-6 sm:py-10">
    <article className="mx-auto max-w-4xl border border-[#D8DED9] border-t-4 border-t-[#006A38] bg-white shadow-sm">
      <header className="border-b border-[#D8DED9] px-5 py-6 sm:px-10 sm:py-8">
        <Link
          to="/definir-funcao?action=cadastro"
          className="mb-8 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#006A38] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Voltar ao cadastro
        </Link>
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#006A38]">
              SGE-IFCE · Sistema de Gestão de Eventos
            </p>
            <h1 className="mt-3 max-w-2xl font-serif text-3xl font-bold leading-tight text-[#17231C] sm:text-4xl">
              Termo de Uso e Aviso de Privacidade
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-gray-600">
              Condições de acesso aplicáveis a alunos, professores e servidores cadastrados.
            </p>
          </div>
          <div className="shrink-0 border-l-2 border-[#A62B26] pl-3 text-xs leading-5 text-gray-600">
            <p className="font-bold uppercase tracking-wide text-[#A62B26]">Documento de referência</p>
            <p>Versão 1.0</p>
          </div>
        </div>
      </header>

      <div className="px-5 py-7 sm:px-10 sm:py-9">
        <p className="mb-7 border-b border-[#E6EBE7] pb-5 font-serif text-base leading-7 text-gray-700">
          Este documento reúne as regras de utilização do SGE-IFCE e as responsabilidades de seus
          usuários. Leia as disposições antes de concluir o cadastro.
        </p>

        <div className="space-y-7">
          {articles.map((article) => (
            <section key={article.title}>
              <h2 className="font-serif text-lg font-bold leading-6 text-[#17231C]">
                {article.title}
              </h2>
              <div className="mt-2 space-y-3 font-serif text-[15px] leading-7 text-gray-700">
                {article.paragraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </section>
          ))}
        </div>

        <footer className="mt-9 border-t border-[#D8DED9] pt-5 text-sm leading-6 text-gray-600">
          <p>
            Estas condições não substituem editais específicos de eventos, normas institucionais ou a
            legislação vigente.
          </p>
          <p className="mt-3 font-semibold text-[#17231C]">SGE-IFCE · Termo de Uso</p>
        </footer>
      </div>
    </article>
  </main>
);