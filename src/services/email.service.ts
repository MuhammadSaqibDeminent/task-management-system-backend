import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: process.env.MAIL_HOST,
  port: Number(process.env.MAIL_PORT),
  secure: process.env.MAIL_SECURE === 'true',

  auth: {
    user: process.env.MAIL_USER,
    pass: process.env.MAIL_PASSWORD,
  },
});

interface sendInvitationEmailProps {
  firstName: string;
  lastName: string;
  email: string;
  organizationName: string;
  role: string;
  token: string;
  expiresAt: Date;
};

export const sendInvitationEmail = async ({
  firstName,
  lastName,
  email,
  organizationName,
  role,
  token,
  expiresAt,
}: sendInvitationEmailProps) => {
  const invitationLink =
    `${process.env.FRONTEND_URL}/invitations/accept?token=${token}`;

  await transporter.sendMail({
    from: process.env.MAIL_FROM,
    to: email,

    subject: `You've been invited to join ${organizationName} at Task Management System`,

    html: `
      <div style="
        font-family: Arial, sans-serif;
        max-width: 600px;
        margin: 0 auto;
        padding: 30px;
      ">

        <h2>You've been invited!</h2>

        <p>
          ${organizationName} has invited you to join
          their organization with the role of ${role}.
        </p>

        <p>
          <strong>Role:</strong> ${role}
        </p>

        <p>
          Click the button below to accept your invitation and join ${organizationName}. This invitation will expire on ${expiresAt.toLocaleString()}.:
        </p>

        <div style="margin: 30px 0;">
          <a
            href="${invitationLink}"
            style="
              display: inline-block;
              padding: 12px 24px;
              background: #000;
              color: #fff;
              text-decoration: none;
              border-radius: 6px;
            "
          >
            Accept Invitation
          </a>
        </div>

        <p>
          If you were not expecting this invitation,
          you can safely ignore this email.
        </p>

      </div>
    `,
  });

  console.log(`Invitation email sent to ${email}`);
};

export default { sendInvitationEmail };