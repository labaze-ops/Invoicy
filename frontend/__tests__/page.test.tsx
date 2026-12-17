
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import {beforeEach, describe, expect} from '@jest/globals';
import Page from '@/app/page';
import ConnectionPage from '@/app/connexion/page';
import ConnectComponent from '@/components/Connect/ConnectComponent';

const mockRouterPush = jest.fn();
const mockRouterReplace = jest.fn();

jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: mockRouterPush,
    replace: mockRouterReplace,
    refresh: jest.fn(),
    forward: jest.fn(),
    back: jest.fn(),
    prefetch: jest.fn(),
  }),
}));

beforeEach(() => {
  mockRouterPush.mockClear();
  mockRouterReplace.mockClear();
  Object.defineProperty(globalThis, 'fetch', {
    configurable: true,
    value: jest.fn().mockResolvedValue({ status: 401 }),
  });
});

// Test for Page App component
describe("Page App", () => {
  it("renders a heading", async () => {
    render(<Page />);
    await waitFor(() => expect(global.fetch).toHaveBeenCalledTimes(1));

    const heading = screen.getByRole("heading", {level: 1});
    expect(heading).toBeDefined();
    expect(heading.textContent).toContain("Vos factures en ordre.");
    expect(
      screen.getByRole("link", { name: /accéder à mon espace/i }).getAttribute("href"),
    ).toBe("/connexion");
  
  });
});


// Test for ConnectComponent component
describe("ConnectComponent", () => {
  it("renders a French sign-in form with a password visibility control", () => {
    render(<ConnectComponent />);

    expect(screen.getByRole("heading", { name: "Connexion" })).toBeDefined();
    expect(screen.getByRole("form", { name: "Formulaire de connexion" })).toBeDefined();
    expect(screen.getByRole("textbox", { name: "Adresse e-mail" })).toBeDefined();
    expect(screen.getByLabelText("Mot de passe")).toBeDefined();
    expect(screen.getByRole("button", { name: "Afficher le mot de passe" })).toBeDefined();
  });

  it("redirects regular users to their profile after login", async () => {
    Object.defineProperty(globalThis, "fetch", {
      configurable: true,
      value: jest.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({ user: { roles: ["ROLE_USER"] } }),
      }),
    });

    render(<ConnectComponent />);
    fireEvent.change(screen.getByRole("textbox", { name: "Adresse e-mail" }), {
      target: { value: "client@example.com" },
    });
    fireEvent.change(screen.getByLabelText("Mot de passe"), {
      target: { value: "SecurePassword1!" },
    });
    fireEvent.submit(screen.getByRole("form", { name: "Formulaire de connexion" }));

    await waitFor(() => {
      expect(mockRouterReplace).toHaveBeenCalledWith("/admin/profile");
    });
  });

  it("starts the guided registration flow", () => {
    render(<ConnectComponent />);

    fireEvent.click(screen.getByRole("button", { name: "Créer un compte" }));

    expect(screen.getByRole("heading", { name: "Créer un compte" })).toBeDefined();
    expect(screen.getByRole("progressbar", { name: "Étape 1 sur 3" })).toBeDefined();
    expect(screen.getByRole("form", { name: "Formulaire d’inscription" })).toBeDefined();
  });

  it("shows a neutral confirmation after requesting a password reset", async () => {
    Object.defineProperty(globalThis, "fetch", {
      configurable: true,
      value: jest.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({
          message: "Si cette adresse est associée à un compte, un lien de réinitialisation va être envoyé.",
        }),
      }),
    });

    render(<ConnectComponent />);
    fireEvent.click(screen.getByRole("button", { name: "Mot de passe oublié ?" }));
    fireEvent.change(screen.getByRole("textbox", { name: "Adresse e-mail" }), {
      target: { value: "client@example.com" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Envoyer le lien" }));

    expect(await screen.findByText(/Si cette adresse est associée à un compte/)).toBeDefined();
  });

  it("opens the new-password form from a reset link query parameter", () => {
    render(<ConnectionPage searchParams={{ resetToken: "a".repeat(64) }} />);

    expect(screen.getByRole("heading", { name: "Nouveau mot de passe" })).toBeDefined();
    expect(screen.getByRole("form", { name: "Formulaire de réinitialisation du mot de passe" })).toBeDefined();
  });
});

