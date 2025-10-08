import { LoginForm } from "../../../components/auth/Login-form";
import Background from "@/components/background";

export default function Home() {
  return (
    // need to have bg image repeted as background with tilted as
    <Background  >
      <div className="">
        <img className="w-[150px] my-5 mx-auto" src="/kandid.svg" alt="" />
        <LoginForm />
      </div>
    </Background>
  );
}
