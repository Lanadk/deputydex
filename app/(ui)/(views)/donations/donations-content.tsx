"use client";

import React, {useState} from "react";
import {Code2, Database, HeartHandshake} from "lucide-react";
import {BaseLayout} from "@/app/(ui)/component-library/template/base-layout/base-layout-lib";
import {PageHeaderLib} from "@/app/(ui)/component-library/template/headers/page-header/page-header-lib";
import {PageContentLib} from "@/app/(ui)/component-library/template/page-content/page-content-lib";
import {ButtonLib} from "@/app/(ui)/component-library/atoms/button/button-lib";
import {LazyDonutChartLib} from "@/app/(ui)/component-library/molecules/chart/lazy-charts";
import {InputLib} from "@/app/(ui)/component-library/molecules/input/input-lib";
import {RadioCardsLib} from "@/app/(ui)/component-library/molecules/radio-cards/radio-cards-lib";
import {StatusBannerLib} from "@/app/(ui)/component-library/molecules/status-banner/status-banner-lib";
import {TabsLib, tabPanelProps} from "@/app/(ui)/component-library/molecules/tabs/tabs-lib";
import {useNotifications} from "@/app/(ui)/component-library/molecules/notification/notification-lib";
import {useAsyncData} from "@/app/(ui)/_shared/hook/use-async-data";
import {donationsGateway} from "@/app/(ui)/gateways/donations/donations.gateway";
import {formatDonationEuros, formatEuros} from "@/app/(ui)/(views)/donations/donation-format";
import {
    DONATION_COSTS,
    donationsToCoverOneMonth,
    toMonthly,
    totalAnnual,
} from "@/app/domains/donations/donation-costs";
import {
    DONATION_PRESET_AMOUNTS,
    eurosToCents,
    parseCustomDonationEuros,
    type DonationFrequency,
} from "@/app/domains/donations/donation-checkout-input";

const REASONS = [
    {
        icon: Database,
        title: "Des données publiques",
        description: "Tout vient de l’open data de l’Assemblée nationale : le site ne vend rien et ne cache rien.",
    },
    {
        icon: Code2,
        title: "Un code libre",
        description: "Le code est disponible sous licence AGPL-3.0 : chacun peut le lire, le vérifier et le réutiliser.",
    },
    {
        icon: HeartHandshake,
        title: "Un projet indépendant",
        description: "Députédex est développé par un développeur indépendant, par passion. Les dons servent à payer les frais détaillés plus bas.",
    },
];

const FREQUENCY_TABS = [
    {id: "once", label: "Une fois"},
    {id: "monthly", label: "Chaque mois"},
];

const CUSTOM_CHOICE = "custom";

const AMOUNT_OPTIONS = [
    ...DONATION_PRESET_AMOUNTS.map((amount) => ({id: String(amount), label: formatDonationEuros(amount)})),
    {id: CUSTOM_CHOICE, label: "Autre montant"},
];

const TAB_ID_PREFIX = "donation-frequency";

export type DonationReturnStatus = "merci" | "annule";

type DonationsContentProps = {
    /** Retour de la page de paiement : don réussi ou annulé. */
    status?: DonationReturnStatus;
    /** Adresse où le donateur gère ou arrête son abonnement. */
    portalUrl?: string;
    /** Ouvre la page de paiement ; par défaut, quitte le site pour elle. */
    redirectTo?: (url: string) => void;
};

const leaveSiteFor = (url: string) => window.location.assign(url);

export function DonationsContent({status, portalUrl, redirectTo = leaveSiteFor}: Readonly<DonationsContentProps>) {
    const {notify} = useNotifications();
    const [frequency, setFrequency] = useState<DonationFrequency>("once");
    const [choice, setChoice] = useState<string>(String(DONATION_PRESET_AMOUNTS[0]));
    const [customAmount, setCustomAmount] = useState("");
    const [pending, setPending] = useState(false);
    const total = useAsyncData(() => donationsGateway.getTotal(), "donations-total");

    const annualTotal = totalAnnual(DONATION_COSTS);
    const monthlyTotal = toMonthly(annualTotal);
    const donutData = DONATION_COSTS.map((cost) => ({
        id: cost.id,
        label: cost.label,
        value: Math.round(toMonthly(cost.annualAmount) * 100) / 100,
    }));

    const amount = choice === CUSTOM_CHOICE ? parseCustomDonationEuros(customAmount) : Number(choice);
    const customInvalid = choice === CUSTOM_CHOICE && customAmount.trim() !== "" && amount === null;
    const monthly = frequency === "monthly";

    const startPayment = () => {
        if (amount === null || pending) return;
        setPending(true);
        donationsGateway
            .createCheckout({frequency, amountCents: eurosToCents(amount)})
            .then(({url}) => redirectTo(url))
            .catch(() => {
                notify({message: "Le paiement est momentanément indisponible. Réessayez dans un instant.", variant: "error"});
                setPending(false);
            });
    };

    return (
        <BaseLayout>
            <div className="mb-8 border-b border-main pb-6">
                <PageHeaderLib
                    title="Faire un don"
                    subtitle="Députédex est gratuit, et le reste. Un petit don suffit à payer le nom de domaine
                    et le serveur : voici ce que coûte le site, et ce que chaque euro y change."
                />
            </div>

            <PageContentLib>
                <div className="flex flex-col gap-8">

                    {status === "merci" && (
                        <StatusBannerLib label="Merci !" text="Votre don a bien été pris en compte." highlighted/>
                    )}
                    {status === "annule" && (
                        <StatusBannerLib label="Paiement annulé" text="Aucun montant n’a été débité."/>
                    )}

                    <section className="chart-lib">
                        <div className="chart-lib__header">
                            <div className="chart-lib__title">Pourquoi on compte sur vous</div>
                        </div>

                        <div className="chart-lib__body grid grid-cols-1 md:grid-cols-3 gap-4">
                            {REASONS.map((reason) => (
                                <div
                                    key={reason.title}
                                    className="bg-surface-1 border border-main rounded-lg p-4 flex flex-col gap-3"
                                >
                                    <div className="flex items-center gap-2">
                                        <reason.icon size={18} className="text-accent"/>
                                        <span className="font-semibold">{reason.title}</span>
                                    </div>
                                    <p className="text-sm text-subtitle-accent">{reason.description}</p>
                                </div>
                            ))}
                        </div>
                    </section>

                    <section id="usage" className="chart-lib scroll-mt-24">
                        <div className="chart-lib__header">
                            <div className="chart-lib__title">Où va l’argent</div>
                            <div className="chart-lib__subtitle">
                                Les frais fixes du site, ramenés au mois, et comment les couvrir
                            </div>
                        </div>

                        <div className="chart-lib__body flex flex-col gap-8">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                                <LazyDonutChartLib data={donutData} height={240} innerRadius={55} outerRadius={95}/>

                                <ul className="flex flex-col gap-3">
                                    {DONATION_COSTS.map((cost) => (
                                        <li
                                            key={cost.id}
                                            className="bg-surface-1 border border-main rounded-lg p-4 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
                                        >
                                            <div className="flex flex-col gap-1">
                                                <span className="font-semibold">{cost.label}</span>
                                                <span className="text-sm text-subtitle-accent">{cost.description}</span>
                                            </div>
                                            <div className="flex flex-col sm:items-end shrink-0">
                                                <span className="font-semibold">
                                                    {formatEuros(toMonthly(cost.annualAmount))} / mois
                                                </span>
                                                <span className="text-sm text-subtitle-accent">
                                                    soit {formatEuros(cost.annualAmount)} par an
                                                </span>
                                            </div>
                                        </li>
                                    ))}

                                    <li className="border border-main rounded-lg p-4 flex items-center justify-between gap-4">
                                        <span className="font-semibold">Total des frais</span>
                                        <div className="flex flex-col items-end">
                                            <span className="font-semibold text-accent">
                                                {formatEuros(monthlyTotal)} / mois
                                            </span>
                                            <span className="text-sm text-subtitle-accent">
                                                soit {formatEuros(annualTotal)} par an
                                            </span>
                                        </div>
                                    </li>

                                    <li
                                        data-testid="donations-received"
                                        className="bg-surface-1 border border-main rounded-lg p-4 flex items-center justify-between gap-4"
                                    >
                                        <span className="font-semibold">Total reçu en dons</span>
                                        {total.data ? (
                                            <span className="font-semibold text-accent">
                                                {formatEuros(total.data.totalEuros)}
                                            </span>
                                        ) : (
                                            <span className="text-sm text-subtitle-accent">
                                                {total.error ? "Indisponible pour le moment" : "Chargement…"}
                                            </span>
                                        )}
                                    </li>
                                </ul>
                            </div>

                            <div id="don" className="scroll-mt-24 border-t border-main pt-6 flex flex-col gap-4">
                                <div>
                                    <h2 className="font-semibold">Faire un don</h2>
                                    <p className="text-sm text-subtitle-accent">
                                        {donationsToCoverOneMonth(monthlyTotal, 1)} dons de {formatDonationEuros(1)} ou{" "}
                                        {donationsToCoverOneMonth(monthlyTotal, 2)} dons de {formatDonationEuros(2)} par
                                        mois couvrent les frais. Même un euro compte.
                                    </p>
                                </div>

                                <TabsLib
                                    tabs={FREQUENCY_TABS}
                                    activeId={frequency}
                                    onChange={(id) => setFrequency(id === "monthly" ? "monthly" : "once")}
                                    ariaLabel="Fréquence du don"
                                    idPrefix={TAB_ID_PREFIX}
                                    variant="segmented"
                                    fullWidth
                                />

                                <div {...tabPanelProps(TAB_ID_PREFIX, frequency)} className="flex flex-col gap-4">
                                    <RadioCardsLib
                                        legend="Montant"
                                        options={AMOUNT_OPTIONS}
                                        value={choice}
                                        onSelect={setChoice}
                                    />

                                    {choice === CUSTOM_CHOICE && (
                                        <div className="flex flex-col gap-1 max-w-xs">
                                            <InputLib
                                                label="Montant en euros"
                                                placeholder="Ex. 5 ou 2,50"
                                                value={customAmount}
                                                onChange={setCustomAmount}
                                            />
                                            <p
                                                className={`text-sm ${customInvalid ? "" : "text-subtitle-accent"}`}
                                                style={customInvalid ? {color: "var(--ui-danger)"} : undefined}
                                            >
                                                {customInvalid
                                                    ? "Saisissez un montant entre 1 € et 500 €."
                                                    : "Entre 1 € et 500 €."}
                                            </p>
                                        </div>
                                    )}

                                    {monthly && (
                                        <p className="text-sm text-subtitle-accent">
                                            Abonnement sans engagement : vous l’arrêtez quand vous voulez.
                                            {portalUrl && (
                                                <>
                                                    {" "}
                                                    <a href={portalUrl} target="_blank" rel="noopener noreferrer"
                                                       className="text-accent hover:underline">
                                                        Gérer mon abonnement
                                                    </a>
                                                    .
                                                </>
                                            )}
                                        </p>
                                    )}

                                    <div className="flex flex-col gap-2 items-start">
                                        <ButtonLib
                                            text={
                                                amount === null
                                                    ? "Donner"
                                                    : `Donner ${formatDonationEuros(amount)}${monthly ? " par mois" : ""}`
                                            }
                                            disabled={amount === null || pending}
                                            onClick={startPayment}
                                        />
                                        <p className="text-sm text-subtitle-accent">
                                            Paiement sécurisé par carte bancaire, Apple Pay ou PayPal, via Stripe.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>

                </div>
            </PageContentLib>
        </BaseLayout>
    );
}
