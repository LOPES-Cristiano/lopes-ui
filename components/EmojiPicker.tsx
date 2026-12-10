'use client';

import React, { useState, useMemo, useEffect, useRef } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  Smile,
  Heart,
  Search,
  Clock,
  ThumbsUp,
  X,
  Coffee,
  Plane,
  Briefcase,
  type LucideIcon,
} from 'lucide-react';

export interface EmojiPickerProps {
  onSelectEmoji: (emoji: string) => void;
  onClose?: () => void;
  className?: string;
  autoFocus?: boolean;
  componentId?: string;
  storageKey?: string;
}

type EmojiItem = {
  char: string;
  name: string;
  keywords: string[];
};

type EmojiCategory = {
  id: string;
  label: string;
  icon: LucideIcon;
  emojis: EmojiItem[];
};

const EMOJI_CATEGORIES: EmojiCategory[] = [
  {
    id: 'smileys',
    label: 'Rostos & Emoções',
    icon: Smile,
    emojis: [
      { char: '😀', name: 'sorriso', keywords: ['feliz', 'alegre', 'smile', 'rosto'] },
      { char: '😃', name: 'sorriso aberto', keywords: ['feliz', 'alegre', 'riso'] },
      { char: '😄', name: 'sorriso com olhos sorridentes', keywords: ['muito feliz', 'gargalhada'] },
      { char: '😁', name: 'sorriso radiante', keywords: ['dentes', 'contente'] },
      { char: '😆', name: 'sorriso com olhos fechados', keywords: ['riso', 'engracado'] },
      { char: '😅', name: 'suor frio sorrindo', keywords: ['alivio', 'nervoso', 'ufa'] },
      { char: '😂', name: 'chorando de rir', keywords: ['risada', 'engracado', 'lol', 'morrendo de rir'] },
      { char: '🤣', name: 'rolando de rir', keywords: ['gargalhada', 'hilario'] },
      { char: '😊', name: 'rosto corado', keywords: ['timido', 'fofo', 'grato'] },
      { char: '😇', name: 'anjo', keywords: ['inocente', 'santo', 'aureola'] },
      { char: '🙂', name: 'sorriso leve', keywords: ['ok', 'concordo', 'simpatico'] },
      { char: '😉', name: 'piscadinha', keywords: ['piscar', 'cumplice', 'segredo'] },
      { char: '😌', name: 'aliviado', keywords: ['calmo', 'paz', 'zen'] },
      { char: '😍', name: 'olhos de coracao', keywords: ['amor', 'apaixonado', 'amei'] },
      { char: '🥰', name: 'rosto com coracoes', keywords: ['amado', 'carinho', 'afeto'] },
      { char: '😘', name: 'beijo com coracao', keywords: ['beijo', 'amor', 'carinho'] },
      { char: '😗', name: 'beijo', keywords: ['biquinho', 'beijinho'] },
      { char: '😋', name: 'delicia', keywords: ['gostoso', 'lingua', 'comida'] },
      { char: '😛', name: 'lingua de fora', keywords: ['brincadeira', 'zueira'] },
      { char: '😜', name: 'piscando com lingua', keywords: ['louco', 'zoeira'] },
      { char: '🤪', name: 'rosto doido', keywords: ['maluco', 'pirado'] },
      { char: '🤨', name: 'sobrancelha levantada', keywords: ['desconfiado', 'duvida', 'hum'] },
      { char: '🧐', name: 'monoculo', keywords: ['analisando', 'investigando', 'observando'] },
      { char: '🤓', name: 'nerd', keywords: ['estudioso', 'oculos', 'geek'] },
      { char: '😎', name: 'oculos escuros', keywords: ['estilo', 'cool', 'patrao', 'show'] },
      { char: '🤩', name: 'olhos de estrelas', keywords: ['impressionado', 'famoso', 'uau'] },
      { char: '🥳', name: 'festa', keywords: ['comemoracao', 'aniversario', 'parabens', 'chapeu'] },
      { char: '😏', name: 'sorriso ironico', keywords: ['ironia', 'safado', 'hum'] },
      { char: '😒', name: 'descontente', keywords: ['chateado', 'reclamando'] },
      { char: '😞', name: 'desapontado', keywords: ['triste', 'decepcionado'] },
      { char: '😔', name: 'pensativo', keywords: ['tristeza', 'reflexivo'] },
      { char: '😟', name: 'preocupado', keywords: ['ansioso', 'medo'] },
      { char: '😕', name: 'confuso', keywords: ['duvida', 'perdido'] },
      { char: '🙁', name: 'rosto triste', keywords: ['chateado', 'bad'] },
      { char: '☹️', name: 'muito triste', keywords: ['depressivo', 'tristao'] },
      { char: '😣', name: 'perseverando', keywords: ['dificil', 'esforco'] },
      { char: '😖', name: 'frustrado', keywords: ['raiva', 'dor'] },
      { char: '😫', name: 'cansado', keywords: ['exausto', 'sono'] },
      { char: '😩', name: 'esgotado', keywords: ['gemendo', 'chega'] },
      { char: '🥺', name: 'olhos pidões', keywords: ['por favor', 'implorando', 'fofinho'] },
      { char: '😢', name: 'chorando', keywords: ['lagrima', 'tristeza', 'choro'] },
      { char: '😭', name: 'berrando de choro', keywords: ['chorao', 'desespero', 'dor'] },
      { char: '😤', name: 'triunfante com vapor', keywords: ['orgulho', 'respirando fundo'] },
      { char: '😠', name: 'irritado', keywords: ['bravo', 'nervoso'] },
      { char: '😡', name: 'furioso', keywords: ['raiva', 'vermelho', 'odio'] },
      { char: '🤬', name: 'xingando', keywords: ['palavrao', 'censura', 'bravo'] },
      { char: '🤯', name: 'cabeca explodindo', keywords: ['chocado', 'mente explodiu', 'inacreditavel'] },
      { char: '😳', name: 'envergonhado', keywords: ['corado', 'vergonha', 'choque'] },
      { char: '🥵', name: 'calor', keywords: ['quente', 'suando', 'abafado'] },
      { char: '🥶', name: 'frio', keywords: ['gelado', 'congelando'] },
      { char: '😱', name: 'gritando de medo', keywords: ['panico', 'susto', 'terror'] },
      { char: '😨', name: 'apavorado', keywords: ['medo', 'susto'] },
      { char: '😰', name: 'ansioso com suor', keywords: ['aperto', 'pressao'] },
      { char: '😥', name: 'alivio triste', keywords: ['quase', 'ufa'] },
      { char: '😓', name: 'suor frio', keywords: ['desconfortavel', 'trabalhoso'] },
      { char: '🤗', name: 'abraco', keywords: ['abracar', 'carinho', 'acolhimento'] },
      { char: '🤔', name: 'pensando', keywords: ['pensar', 'duvida', 'ideia', 'hum'] },
      { char: '🤭', name: 'mao na boca', keywords: ['ops', 'risinho', 'falei demais'] },
      { char: '🤫', name: 'silencio', keywords: ['calado', 'shh', 'segredo'] },
      { char: '🤥', name: 'pinocquio', keywords: ['mentira', 'nariz grande'] },
      { char: '😶', name: 'sem boca', keywords: ['mudo', 'sem palavras'] },
      { char: '😐', name: 'neutro', keywords: ['serio', 'sem expressao'] },
      { char: '😑', name: 'inexpressivo', keywords: ['tanto faz', 'sem paciencia'] },
      { char: '😬', name: 'careta', keywords: ['constrangido', 'climinha'] },
      { char: '🙄', name: 'revirando olhos', keywords: ['preguica', 'saco', 'tedio'] },
      { char: '😯', name: 'surpreso', keywords: ['oh', 'uau'] },
      { char: '😦', name: 'boca aberta', keywords: ['chocado', 'espantado'] },
      { char: '😮', name: 'rosto aberto', keywords: ['uau', 'impressionado'] },
      { char: '😲', name: 'atoniado', keywords: ['perplexo', 'surpresa'] },
      { char: '🥱', name: 'bocejando', keywords: ['sono', 'tedio'] },
      { char: '😴', name: 'dormindo', keywords: ['sono', 'zzz', 'soninho'] },
      { char: '🤤', name: 'babando', keywords: ['delicia', 'vontade', 'sono'] },
      { char: '😪', name: 'sonolento', keywords: ['cansado', 'gota'] },
      { char: '😵', name: 'tonto', keywords: ['desmaiado', 'tontura'] },
      { char: '🤐', name: 'boca fechada ziper', keywords: ['bico calado', 'segredo'] },
      { char: '🥴', name: 'embriagado', keywords: ['tonto', 'estranho'] },
      { char: '🤢', name: 'enjoado', keywords: ['nojo', 'verde'] },
      { char: '🤮', name: 'vomitando', keywords: ['nojento', 'passando mal'] },
      { char: '🤧', name: 'espirrando', keywords: ['gripe', 'doente', 'lenco'] },
      { char: '😷', name: 'mascara medica', keywords: ['saude', 'hospital', 'virus'] },
      { char: '🤒', name: 'termometro', keywords: ['febre', 'doente'] },
      { char: '🤕', name: 'curativo', keywords: ['machucado', 'dor de cabeca'] },
    ],
  },
  {
    id: 'people',
    label: 'Pessoas & Gestos',
    icon: ThumbsUp,
    emojis: [
      { char: '👍', name: 'joinha', keywords: ['ok', 'positivo', 'concordo', 'curtir', 'beleza', 'certo', 'aprovado'] },
      { char: '👎', name: 'descurtir', keywords: ['nao', 'negativo', 'reprovado', 'ruim'] },
      { char: '👏', name: 'palmas', keywords: ['parabens', 'aplauso', 'bravos', 'conquista'] },
      { char: '🙌', name: 'maos para cima', keywords: ['vitoria', 'comemorar', 'gloria', 'amem'] },
      { char: '👐', name: 'maos abertas', keywords: ['aberto', 'acolher'] },
      { char: '🤲', name: 'palmas juntas', keywords: ['oracao', 'oferta', 'rezar'] },
      { char: '🤝', name: 'aperto de maos', keywords: ['acordo', 'negocio', 'combinado', 'parceria', 'fechado'] },
      { char: '🙏', name: 'maos juntas', keywords: ['por favor', 'agradecido', 'obrigado', 'gratidao', 'amem', 'rezar'] },
      { char: '✍️', name: 'escrevendo', keywords: ['caneta', 'anotando', 'nota'] },
      { char: '💅', name: 'unha', keywords: ['arrasei', 'debochando', 'esmaltes'] },
      { char: '🤳', name: 'selfie', keywords: ['foto', 'camera', 'celular'] },
      { char: '💪', name: 'biceps', keywords: ['forca', 'forte', 'foco', 'treino', 'determinado'] },
      { char: '🦾', name: 'braco mecanico', keywords: ['robo', 'tecnologia'] },
      { char: '🦿', name: 'perna mecanica', keywords: ['protese'] },
      { char: '🦵', name: 'perna', keywords: ['chute', 'andar'] },
      { char: '🦶', name: 'pe', keywords: ['passo', 'pe'] },
      { char: '👂', name: 'orelha', keywords: ['ouvir', 'escutar'] },
      { char: '👃', name: 'nariz', keywords: ['cheiro', 'faro'] },
      { char: '🧠', name: 'cerebro', keywords: ['inteligencia', 'mente', 'ideia', 'pensar'] },
      { char: '🫀', name: 'coracao orgao', keywords: ['anatomia', 'cardio'] },
      { char: '🫁', name: 'pulmoes', keywords: ['respirar', 'ar'] },
      { char: '🦷', name: 'dente', keywords: ['dentista', 'odonto'] },
      { char: '🦴', name: 'osso', keywords: ['esqueleto', 'cachorro'] },
      { char: '👀', name: 'olhos', keywords: ['olhando', 'atencao', 'de olho', 'observando', 'veja'] },
      { char: '👁️', name: 'olho', keywords: ['visao', 'olhar'] },
      { char: '👅', name: 'lingua', keywords: ['gosto', 'paladar'] },
      { char: '👄', name: 'boca', keywords: ['labios', 'fala'] },
      { char: '👋', name: 'tchau', keywords: ['ola', 'oi', 'adeus', 'aceno'] },
      { char: '🤚', name: 'mao levantada', keywords: ['pare', 'alto'] },
      { char: '🖐️', name: 'mao aberta', keywords: ['cinco', 'pare'] },
      { char: '✋', name: 'palma da mao', keywords: ['pare', 'chega'] },
      { char: '🖖', name: 'saudacao vulcana', keywords: ['spock', 'vida longa'] },
      { char: '👌', name: 'ok', keywords: ['perfeito', 'otimo', 'tudo certo'] },
      { char: '🤌', name: 'gesto italiano', keywords: ['que e isso', 'o que voce quer'] },
      { char: '🤏', name: 'pouquinho', keywords: ['quase nada', 'pouco'] },
      { char: '✌️', name: 'paz e amor', keywords: ['dois', 'vitoria'] },
      { char: '🤞', name: 'dedos cruzados', keywords: ['sorte', 'torcida', 'esperanca'] },
      { char: '🤟', name: 'te amo', keywords: ['rock', 'linguagem de sinais'] },
      { char: '🤘', name: 'rock', keywords: ['metal', 'chifre'] },
      { char: '🤙', name: 'hang loose', keywords: ['tranquilo', 'liga noiz', 'shaka'] },
      { char: '👈', name: 'apontando esquerda', keywords: ['esquerda', 'lado'] },
      { char: '👉', name: 'apontando direita', keywords: ['direita', 'olha ali'] },
      { char: '👆', name: 'apontando cima', keywords: ['cima', 'acima'] },
      { char: '🖕', name: 'dedo do meio', keywords: ['raiva'] },
      { char: '👇', name: 'apontando baixo', keywords: ['abaixo', 'aqui embaixo'] },
      { char: '☝️', name: 'um dedo cima', keywords: ['atencao', 'primeiro'] },
    ],
  },
  {
    id: 'work_objects',
    label: 'Trabalho & Negócios',
    icon: Briefcase,
    emojis: [
      { char: '💼', name: 'maleta', keywords: ['trabalho', 'empresa', 'escritorio', 'negocio'] },
      { char: '📊', name: 'grafico de barras', keywords: ['dados', 'metricas', 'relatorio', 'bi', 'analytics'] },
      { char: '📈', name: 'grafico subindo', keywords: ['crescimento', 'lucro', 'vendas', 'sucesso'] },
      { char: '📉', name: 'grafico descendo', keywords: ['queda', 'prejuizo'] },
      { char: '📋', name: 'prancheta', keywords: ['tarefa', 'checklist', 'demanda', 'processo'] },
      { char: '📁', name: 'pasta', keywords: ['documento', 'arquivos'] },
      { char: '📂', name: 'pasta aberta', keywords: ['organizar', 'pastas'] },
      { char: '📄', name: 'pagina', keywords: ['texto', 'papel', 'relatorio'] },
      { char: '📑', name: 'marcadores', keywords: ['abas', 'documentos'] },
      { char: '📅', name: 'calendario', keywords: ['agenda', 'data', 'reuniao', 'prazo'] },
      { char: '📆', name: 'calendario de folha', keywords: ['dia', 'mes'] },
      { char: '⏰', name: 'despertador', keywords: ['horario', 'tempo', 'urgente', 'hora'] },
      { char: '⏱️', name: 'cronometro', keywords: ['timer', 'timetracking', 'tempo'] },
      { char: '💻', name: 'notebook', keywords: ['computador', 'laptop', 'sistema', 'ti'] },
      { char: '🖥️', name: 'computador', keywords: ['desktop', 'tela', 'monitor'] },
      { char: '📱', name: 'celular', keywords: ['smartphone', 'telefone', 'whatsapp', 'mobile'] },
      { char: '📞', name: 'telefone', keywords: ['ligacao', 'chamada', 'suporte'] },
      { char: '📠', name: 'fax', keywords: ['aparelho'] },
      { char: '📧', name: 'email', keywords: ['correio', 'mensagem', 'enviar'] },
      { char: '📦', name: 'pacote', keywords: ['estoque', 'entrega', 'caixa', 'produto', 'logistica'] },
      { char: '🏷️', name: 'etiqueta', keywords: ['preco', 'tag', 'codigo'] },
      { char: '💰', name: 'saco de dinheiro', keywords: ['dinheiro', 'financeiro', 'pagamento', 'caixa', 'capital'] },
      { char: '💵', name: 'nota de dinheiro', keywords: ['dolar', 'reais', 'pagar'] },
      { char: '💳', name: 'cartao de credito', keywords: ['pagamento', 'debito', 'compra'] },
      { char: '🧾', name: 'recibo', keywords: ['nota fiscal', 'comprovante', 'nfe'] },
      { char: '🔒', name: 'cadeado trancado', keywords: ['seguranca', 'protegido', 'senha'] },
      { char: '🔓', name: 'cadeado aberto', keywords: ['liberado', 'desbloqueado'] },
      { char: '🔑', name: 'chave', keywords: ['acesso', 'permissao', 'login'] },
      { char: '🛒', name: 'carrinho de compras', keywords: ['compras', 'venda', 'varejo'] },
      { char: '🏪', name: 'loja', keywords: ['filial', 'moveis', 'eletro', 'matriz', 'estabelecimento'] },
      { char: '🏢', name: 'predio comercial', keywords: ['matriz', 'sede', 'escritorio'] },
    ],
  },
  {
    id: 'symbols',
    label: 'Símbolos & Destaques',
    icon: Heart,
    emojis: [
      { char: '❤️', name: 'coracao vermelho', keywords: ['amor', 'love', 'coração', 'curtir'] },
      { char: '💙', name: 'coracao azul', keywords: ['azul', 'confianca'] },
      { char: '💚', name: 'coracao verde', keywords: ['esperanca', 'verde', 'certo'] },
      { char: '💛', name: 'coracao amarelo', keywords: ['alegria', 'amarelo'] },
      { char: '🧡', name: 'coracao laranja', keywords: ['energia', 'laranja'] },
      { char: '💜', name: 'coracao roxo', keywords: ['roxo', 'nobreza'] },
      { char: '🖤', name: 'coracao preto', keywords: ['preto', 'luto'] },
      { char: '🤍', name: 'coracao branco', keywords: ['paz', 'branco'] },
      { char: '🤎', name: 'coracao marrom', keywords: ['marrom'] },
      { char: '💔', name: 'coracao partido', keywords: ['tristeza', 'quebrado'] },
      { char: '💖', name: 'coracao brilhante', keywords: ['brilho', 'especial'] },
      { char: '✨', name: 'brilhos', keywords: ['novo', 'magica', 'destaque', 'top', 'perfeito'] },
      { char: '🔥', name: 'fogo', keywords: ['quente', 'bombando', 'urgente', 'top', 'hype', 'foco'] },
      { char: '⚡', name: 'raio', keywords: ['rapido', 'eletrico', 'energia', 'agil'] },
      { char: '🎉', name: 'festa cone', keywords: ['parabens', 'comemorar', 'meta batida', 'aniversario', 'sucesso'] },
      { char: '🎊', name: 'confetes', keywords: ['festa', 'comemoracao'] },
      { char: '🚀', name: 'foguete', keywords: ['lancamento', 'decolou', 'rapido', 'crescimento', 'meta'] },
      { char: '⭐', name: 'estrela', keywords: ['favorito', 'destaque', 'nota'] },
      { char: '🌟', name: 'estrela brilhante', keywords: ['brilho', 'qualidade'] },
      { char: '🎯', name: 'alvo', keywords: ['objetivo', 'meta', 'foco', 'acertou'] },
      { char: '🏆', name: 'trofeu', keywords: ['campeao', 'vencedor', 'primeiro lugar', 'premio'] },
      { char: '🥇', name: 'medalha de ouro', keywords: ['primeiro', 'campeao'] },
      { char: '🥈', name: 'medalha de prata', keywords: ['segundo'] },
      { char: '🥉', name: 'medalha de bronze', keywords: ['terceiro'] },
      { char: '💡', name: 'lampada', keywords: ['ideia', 'dica', 'insight', 'solucao'] },
      { char: '📌', name: 'alfinete', keywords: ['fixar', 'importante', 'destacar', 'lembrete'] },
      { char: '📍', name: 'marcador de mapa', keywords: ['local', 'endereco', 'filial', 'aqui'] },
      { char: '✅', name: 'check verde', keywords: ['concluido', 'feito', 'aprovado', 'certo', 'ok'] },
      { char: '❌', name: 'x vermelho', keywords: ['cancelado', 'erro', 'errado', 'reprovado'] },
      { char: '⚠️', name: 'alerta', keywords: ['atencao', 'cuidado', 'aviso'] },
      { char: '🚨', name: 'sirene', keywords: ['urgente', 'emergencia', 'critico'] },
      { char: 'ℹ️', name: 'informacao', keywords: ['info', 'detalhe', 'aviso'] },
      { char: '🔔', name: 'sino', keywords: ['notificacao', 'alerta'] },
      { char: '🔕', name: 'sino mudo', keywords: ['silencioso', 'sem notificacao'] },
      { char: '💯', name: '100 pontos', keywords: ['perfeito', 'cem por cento', 'nota 10'] },
    ],
  },
  {
    id: 'food',
    label: 'Alimentos & Bebidas',
    icon: Coffee,
    emojis: [
      { char: '☕', name: 'cafe', keywords: ['cafezinho', 'pausa', 'manha', 'reuniao'] },
      { char: '🍵', name: 'cha', keywords: ['bebida quente'] },
      { char: '🥤', name: 'copo com canudo', keywords: ['refrigerante', 'suco'] },
      { char: '🧃', name: 'suco de caixinha', keywords: ['suco', 'lanche'] },
      { char: '💧', name: 'gota de agua', keywords: ['hidratar', 'agua'] },
      { char: '🍕', name: 'pizza', keywords: ['comida', 'lanche', 'sextou'] },
      { char: '🍔', name: 'hamburguer', keywords: ['fast food', 'lanche'] },
      { char: '🍟', name: 'batata frita', keywords: ['lanche'] },
      { char: '🥪', name: 'sanduiche', keywords: ['misto', 'pao'] },
      { char: '🥖', name: 'baguete', keywords: ['pao', 'lanche'] },
      { char: '🥐', name: 'croissant', keywords: ['cafe da manha', 'lanche'] },
      { char: '🥩', name: 'carne', keywords: ['churrasco', 'carne'] },
      { char: '🍗', name: 'frango', keywords: ['frango', 'coxa'] },
      { char: '🧀', name: 'queijo', keywords: ['frios', 'laticinios'] },
      { char: '🍎', name: 'maca', keywords: ['fruta', 'saudavel'] },
      { char: '🍌', name: 'banana', keywords: ['fruta', 'saudavel'] },
      { char: '🍇', name: 'uva', keywords: ['fruta', 'uva'] },
      { char: '🥑', name: 'abacate', keywords: ['fruta', 'abacate'] },
      { char: '🥦', name: 'brocolis', keywords: ['vegetal', 'saudavel'] },
      { char: '🍷', name: 'taca de vinho', keywords: ['adega', 'vinho', 'comemorar'] },
      { char: '🍻', name: 'brinde de cerveja', keywords: ['cerveja', 'sextou', 'comemoracao', 'happy hour'] },
      { char: '🎂', name: 'bolo de aniversario', keywords: ['festa', 'parabens', 'aniversario'] },
      { char: '🍫', name: 'chocolate', keywords: ['doce', 'sobremesa'] },
    ],
  },
  {
    id: 'travel',
    label: 'Lugares & Viagem',
    icon: Plane,
    emojis: [
      { char: '✈️', name: 'aviao', keywords: ['viagem', 'voo'] },
      { char: '🚗', name: 'carro', keywords: ['veiculo', 'automovel', 'transito'] },
      { char: '🚚', name: 'caminhao', keywords: ['transporte', 'entrega', 'logistica', 'carga'] },
      { char: '🛵', name: 'moto delivery', keywords: ['motoboy', 'entrega rapida'] },
      { char: '🚲', name: 'bicicleta', keywords: ['bike', 'pedalar'] },
      { char: '⛽', name: 'posto de gasolina', keywords: ['combustivel', 'abastecer'] },
      { char: '🏠', name: 'casa', keywords: ['home office', 'lar', 'residencia'] },
      { char: '🏖️', name: 'praia', keywords: ['ferias', 'sol', 'mar'] },
      { char: '🌍', name: 'globo', keywords: ['mundo', 'terra', 'global'] },
      { char: '☀️', name: 'sol', keywords: ['dia', 'claro', 'bom dia'] },
      { char: '🌧️', name: 'chuva', keywords: ['tempo', 'chuvoso'] },
      { char: '⛈️', name: 'tempestade', keywords: ['chuva forte', 'trovao'] },
    ],
  },
];

const LOCAL_STORAGE_RECENT_KEY = 'lopes_ui_recent_emojis_v1';

function loadStoredRecentEmojis(storageKey: string): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const stored = localStorage.getItem(storageKey);
    if (stored) {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed)) {
        return parsed.filter((x): x is string => typeof x === 'string').slice(0, 16);
      }
    }
  } catch {
    // ignore storage errors
  }
  return [];
}

export default function EmojiPicker({
  onSelectEmoji,
  onClose,
  className = '',
  autoFocus = true,
  componentId,
  storageKey = LOCAL_STORAGE_RECENT_KEY,
}: EmojiPickerProps) {
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('smileys');
  const [recentEmojis, setRecentEmojis] = useState<string[]>(() => loadStoredRecentEmojis(storageKey));
  const [prevStorageKey, setPrevStorageKey] = useState(storageKey);
  if (prevStorageKey !== storageKey) {
    setPrevStorageKey(storageKey);
    setRecentEmojis(loadStoredRecentEmojis(storageKey));
  }
  const searchInputRef = useRef<HTMLInputElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const sectionRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const prefersReducedMotion = useReducedMotion();

  const scrollToCategory = (categoryId: string) => {
    setActiveCategory(categoryId);
    setSearch('');
    requestAnimationFrame(() => {
      sectionRefs.current[categoryId]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  useEffect(() => {
    if (autoFocus) {
      searchInputRef.current?.focus();
    }
  }, [autoFocus]);

  const handleSelect = (emojiChar: string) => {
    // Salva nos recentes
    try {
      const updated = [emojiChar, ...recentEmojis.filter((e) => e !== emojiChar)].slice(0, 20);
      setRecentEmojis(updated);
      localStorage.setItem(storageKey, JSON.stringify(updated));
    } catch {
      // ignore
    }
    onSelectEmoji(emojiChar);
  };

  // Filtro de busca
  const filteredEmojis = useMemo(() => {
    if (!search.trim()) return null;
    const term = search.toLowerCase().trim();
    const results: EmojiItem[] = [];
    const seen = new Set<string>();

    for (const cat of EMOJI_CATEGORIES) {
      for (const emoji of cat.emojis) {
        if (seen.has(emoji.char)) continue;
        const matchesName = emoji.name.toLowerCase().includes(term);
        const matchesKeyword = emoji.keywords.some((k) => k.toLowerCase().includes(term));
        if (matchesName || matchesKeyword) {
          seen.add(emoji.char);
          results.push(emoji);
        }
      }
    }
    return results;
  }, [search]);

  return (
    <motion.div
      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.96 }}
      animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.96 }}
      transition={{ duration: prefersReducedMotion ? 0.08 : 0.16, ease: 'easeOut' }}
      className={`w-[520px] max-w-[calc(100vw-1.5rem)] rounded-[var(--radius-overlay)] border border-border bg-surface text-foreground shadow-[var(--shadow-floating)] overflow-hidden flex flex-col z-50 select-none ${className}`}
      onClick={(e) => e.stopPropagation()}
    >
      {/* Barra de categorias no topo estilo WhatsApp (ícones limpos + sublinhado ativo) */}
      <div className="flex items-center justify-between px-3 pt-2.5 pb-1">
        {recentEmojis.length > 0 && (
          <button
            data-component-id={componentId ? `${componentId}.cat-recent` : undefined}
            type="button"
            title="Recentes"
            aria-label="Recentes"
            onClick={() => scrollToCategory('recent')}
            className={`relative flex flex-1 flex-col items-center py-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 cursor-pointer ${
              activeCategory === 'recent'
                ? 'text-foreground'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <Clock size={18} strokeWidth={1.9} />
            <span
              className={`mt-1.5 h-[3px] w-6 rounded-full transition-opacity ${
                activeCategory === 'recent' ? 'bg-primary opacity-100' : 'opacity-0'
              }`}
            />
          </button>
        )}
        {EMOJI_CATEGORIES.map((category) => {
          const Icon = category.icon;
          const isActive = activeCategory === category.id;
          return (
            <button
              data-component-id={componentId ? `${componentId}.cat-${category.id}` : undefined}
              key={category.id}
              type="button"
              title={category.label}
              aria-label={category.label}
              onClick={() => scrollToCategory(category.id)}
              className={`relative flex flex-1 flex-col items-center py-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 cursor-pointer ${
                isActive
                  ? 'text-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Icon size={18} strokeWidth={1.9} />
              <span
                className={`mt-1.5 h-[3px] w-6 rounded-full transition-opacity ${
                  isActive ? 'bg-primary opacity-100' : 'opacity-0'
                }`}
              />
            </button>
          );
        })}
        {onClose && (
          <button
            data-component-id={componentId ? `${componentId}.close` : undefined}
            type="button"
            onClick={onClose}
            className="ml-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-surface-hover hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 cursor-pointer"
            title="Fechar"
            aria-label="Fechar"
          >
            <X size={16} />
          </button>
        )}
      </div>

      {/* Campo de busca pill estilo WhatsApp */}
      <div className="px-4 pb-2.5 pt-1">
        <div className="relative flex items-center">
          <Search
            aria-hidden="true"
            size={15}
            className="pointer-events-none absolute left-3.5 text-muted-foreground"
          />
          <input
            data-component-id={componentId ? `${componentId}.search` : undefined}
            ref={searchInputRef}
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Pesquisar emoji"
            aria-label="Pesquisar emoji"
            className="h-9 w-full rounded-full border border-border bg-surface-muted pl-9 pr-8 text-xs text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:border-primary transition-colors"
          />
          {search && (
            <button
              data-component-id={componentId ? `${componentId}.search-clear` : undefined}
              type="button"
              aria-label="Limpar busca"
              onClick={() => setSearch('')}
              className="absolute right-2.5 rounded-full p-0.5 text-muted-foreground hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
            >
              <X aria-hidden="true" size={14} />
            </button>
          )}
        </div>
      </div>

      {/* Grade contínua e espaçosa de emojis */}
      <div
        ref={scrollContainerRef}
        className="max-h-[380px] space-y-4 overflow-y-auto overscroll-contain px-4 pb-4"
      >
        {search ? (
          <div>
            <p className="mb-2 text-[12px] font-medium text-muted-foreground">
              Resultados ({filteredEmojis?.length ?? 0})
            </p>
            {filteredEmojis && filteredEmojis.length > 0 ? (
              <div className="grid grid-cols-11 gap-0.5">
                {filteredEmojis.map((item) => (
                  <button
                    data-component-id={componentId ? `${componentId}.emoji-search-item` : undefined}
                    key={`${item.char}-${item.name}`}
                    type="button"
                    onClick={() => handleSelect(item.char)}
                    className="flex h-10 w-10 items-center justify-center rounded-xl font-emoji text-[24px] leading-none hover:bg-surface-hover hover:scale-115 active:scale-95 transition-[background-color,transform] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 cursor-pointer"
                    title={item.name}
                  >
                    {item.char}
                  </button>
                ))}
              </div>
            ) : (
              <div className="py-10 text-center text-xs text-muted-foreground">
                Nenhum emoji encontrado para &ldquo;{search}&rdquo;.
              </div>
            )}
          </div>
        ) : (
          <>
            {recentEmojis.length > 0 && (
              <div
                ref={(el) => {
                  sectionRefs.current.recent = el;
                }}
              >
                <p className="mb-1.5 text-[12px] font-medium text-muted-foreground">Recentes</p>
                <div className="grid grid-cols-11 gap-0.5">
                  {recentEmojis.map((char) => (
                    <button
                      data-component-id={componentId ? `${componentId}.emoji-recent-item` : undefined}
                      key={char}
                      type="button"
                      onClick={() => handleSelect(char)}
                      className="flex h-10 w-10 items-center justify-center rounded-xl font-emoji text-[24px] leading-none hover:bg-surface-hover hover:scale-115 active:scale-95 transition-[background-color,transform] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 cursor-pointer"
                    >
                      {char}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {EMOJI_CATEGORIES.map((cat) => (
              <div
                key={cat.id}
                ref={(el) => {
                  sectionRefs.current[cat.id] = el;
                }}
              >
                <p className="mb-1.5 text-[12px] font-medium text-muted-foreground">{cat.label}</p>
                <div className="grid grid-cols-11 gap-0.5">
                  {cat.emojis.map((item) => (
                    <button
                      data-component-id={componentId ? `${componentId}.emoji-item` : undefined}
                      key={`${item.char}-${item.name}`}
                      type="button"
                      onClick={() => handleSelect(item.char)}
                      className="flex h-10 w-10 items-center justify-center rounded-xl font-emoji text-[24px] leading-none hover:bg-surface-hover hover:scale-115 active:scale-95 transition-[background-color,transform] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 cursor-pointer"
                      title={item.name}
                    >
                      {item.char}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </>
        )}
      </div>
    </motion.div>
  );
}
