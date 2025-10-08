"use client";

import { useSearchParams, useRouter } from "next/navigation";
import AddressForm from "../components/AddressForm";

export default function EditAddressPage() {
    const searchParams = useSearchParams();
    const addressId = searchParams.get("id");
    const router = useRouter();

    if (!addressId) {
        router.replace("/address/add");
    }

    return <AddressForm edit={true} addressId={addressId} />;
}
