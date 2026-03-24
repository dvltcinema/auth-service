import { Inject, Injectable } from '@nestjs/common';
import { ClientProxy } from "@nestjs/microservices";
import type { EmailChangedEvent, OtpRequestedEvent, PhoneChangedEvent } from "@dvltcinema/contracts";

@Injectable()
export class MessagingService {
  constructor(@Inject('NOTIFICATIONS_CLIENT') private readonly client: ClientProxy) {
  }

  async otpRequested(data: OtpRequestedEvent) {
    return this.client.emit("auth.otp.requested", data);
  }

  async phoneChanged(data: PhoneChangedEvent) {
    return this.client.emit("account.phone.change", data);
  }

  async emailChanged(data: EmailChangedEvent) {
    return this.client.emit("account.email.change", data);
  }

}
