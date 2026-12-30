import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

// Use vi.hoisted so mockSendMail is available when vi.mock is hoisted
const { mockSendMail } = vi.hoisted(() => ({
    mockSendMail: vi.fn(),
}));

vi.mock("nodemailer", () => ({
    default: {
        createTransport: vi.fn(() => ({
            sendMail: mockSendMail,
        })),
    },
}));

import { sendInvitationEmail } from "../../../src/services/email.service";

describe("email.service - sendInvitationEmail", () => {
    const originalEnv = process.env;

    const sampleProps = {
        firstName: "Jane",
        lastName: "Doe",
        email: "jane.doe@example.com",
        organizationName: "Acme Corp",
        role: "developer",
        token: "test-invitation-token-12345",
        expiresAt: new Date("2026-12-31T23:59:59Z"),
    };

    beforeEach(() => {
        vi.clearAllMocks();
        process.env = {
            ...originalEnv,
            FRONTEND_URL: "https://app.example.com",
            MAIL_FROM: "no-reply@example.com",
        };
    });

    afterEach(() => {
        process.env = originalEnv;
    });

    it("should send an email with the correct recipient, subject, and invitation link", async () => {
        mockSendMail.mockResolvedValueOnce({ messageId: "mock-message-id" });

        await sendInvitationEmail(sampleProps);

        expect(mockSendMail).toHaveBeenCalledTimes(1);

        const mailOptions = mockSendMail.mock.calls[0][0];

        expect(mailOptions.from).toBe("no-reply@example.com");
        expect(mailOptions.to).toBe("jane.doe@example.com");
        expect(mailOptions.subject).toBe(
            "You've been invited to join Acme Corp at Task Management System"
        );

        const expectedLink = "https://app.example.com/invitations/accept?token=test-invitation-token-12345";
        expect(mailOptions.html).toContain(expectedLink);
        expect(mailOptions.html).toContain("Acme Corp");
        expect(mailOptions.html).toContain("developer");
    });

    it("should throw an error if the email transporter fails to send", async () => {
        mockSendMail.mockRejectedValueOnce(new Error("SMTP Connection Failed"));

        await expect(sendInvitationEmail(sampleProps)).rejects.toThrow("SMTP Connection Failed");
    });
});
