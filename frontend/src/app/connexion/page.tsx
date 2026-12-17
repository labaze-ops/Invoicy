
import NavBarComponent from "@/components/Navbar/NavBarComponent";
import FooterComponent from "@/components/Footer/FooterComponent";
import Box from "@mui/material/Box";
import ConnectComponent from "@/components/Connect/ConnectComponent";

type PageProps = {
  searchParams: { [key: string]: string | string[] | undefined };
};

export default function Page({ searchParams }: PageProps) {
  const resetToken = searchParams.resetToken;

  return (
    <Box sx={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <NavBarComponent />
      <ConnectComponent
        initialResetToken={typeof resetToken === "string" ? resetToken : null}
      />
      <FooterComponent />
    </Box>
  );
}
