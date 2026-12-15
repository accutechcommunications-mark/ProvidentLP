export interface ConsultationRequest {
  name: string;
  email: string;
  topic: string;
  message: string;
}

export function buildConsultationEmail(recipient: string, request: ConsultationRequest): string {
  if (!/^[^\s@?&#]+@[^\s@?&#]+\.[^\s@?&#]+$/.test(recipient)) {
    throw new Error('The consultation recipient must be a valid email address.');
  }
  if (!request.name.trim() || !request.email.trim() || !request.topic.trim()) {
    throw new Error('Name, email, and area of interest are required.');
  }
  const subject = 'Consultation Request - Provident Legacy Partners';
  const body = `Name: ${request.name.trim()}\nEmail: ${request.email.trim()}\nArea of interest: ${request.topic.trim()}\n\n${request.message.trim()}`;
  return `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
