import { MailerService } from '@nestjs-modules/mailer';
import { Injectable } from '@nestjs/common';

@Injectable()
export class EmailService {
  constructor(private mailerService: MailerService) {}

  sendEmail(email: string, code: number) {
    this.mailerService.sendMail({
      to: email,
      subject: 'Confirmation code',
      template: 'index',
      context: {
        code,
      },
    });
  }
}
