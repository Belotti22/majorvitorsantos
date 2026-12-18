import { z } from "zod";

export const SUBJECTS = {
  demanda: "Demanda do bairro",
  sugestao: "Sugestão de projeto",
  informacao: "Pedido de informação",
  correcao: "Correção de informação do portal",
  imprensa: "Imprensa",
  outro: "Outro assunto",
} as const;

export const contactSchema = z.object({
  name: z.string().trim().min(3, "Informe seu nome completo").max(120),
  email: z.email("Informe um e-mail válido").max(160),
  phone: z.string().trim().max(20).regex(/^[\d\s()+-]*$/, "Use apenas números").optional().or(z.literal("")),
  neighborhood: z.string().trim().max(80).optional().or(z.literal("")),
  subject: z.enum(Object.keys(SUBJECTS) as [keyof typeof SUBJECTS, ...(keyof typeof SUBJECTS)[]], { error: "Escolha um assunto" }),
  message: z.string().trim().min(20, "Descreva sua mensagem com pelo menos 20 caracteres").max(3000),
  consent: z.literal(true, { error: "É preciso concordar com o tratamento dos dados para enviar" }),
  website: z.string().max(0).optional(), // honeypot
  startedAt: z.number().optional(),
});

export type ContactInput = z.infer<typeof contactSchema>;
