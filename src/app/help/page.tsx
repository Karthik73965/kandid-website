'use client';
import Footer from '@/components/Footer';
import React from 'react';

const HelpSupport = () => {
    return (
        <>
            <div className="h-auto min-h-[50vh]0 text-white p-6 rounded-lg mt-10 text-center max-w-4xl mx-auto">
                <h1 className="text-4xl font-bold mb-6">About Us</h1>

                <div className="space-y-4 text-lg leading-relaxed text-center">
                    <p>
                        With the rise of instant deliveries, the way we shop has
                        changed forever. Everyone now expects everything at
                        their doorstep in minutes — including fashion. But
                        today’s quick commerce apps feel like hypermarkets,
                        cluttered with groceries, electronics, and stationery.
                        Fashion deserves its own space.
                    </p>
                    <p>
                        That’s why we’re building <b>Kandid</b> — India’s first
                        fashion-focused quick commerce platform. We deliver
                        curated styles to Gen Z and young millennials in just 60
                        minutes, with a unique <b>Try & Buy</b> option. Whether
                        you’re trend-conscious and chasing the latest looks, or
                        fit-conscious and unsure if something will suit you —
                        Kandid lets you try, decide, and buy instantly.
                    </p>
                    <p>
                        At Kandid, we’re not just delivering clothes. We’re
                        reimagining how India shops for fashion — faster,
                        smarter, and more curated.
                    </p>
                    <p className="mt-6 font-medium">
                        📞 For queries call us on:{" "}
                        <a href="tel:+919305709846" className="text-blue-400 underline">
                            +91 93057 09846
                        </a>{" "}
                        <br />
                        ✉️ Send your query to:{" "}
                        <a href="mailto:keshav@kandid.me" className="text-blue-400 underline">
                            keshav@kandid.me
                        </a>
                    </p>
                </div>
            </div>
        </>
    );
};

export default HelpSupport;
