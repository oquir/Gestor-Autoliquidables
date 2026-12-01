import { Banner, Nav, Title } from '../../layout';
import type { TypesForm } from '@features/switch-tramite';

const FormLayout = ({ typeForm, children }: { typeForm: TypesForm; children: React.ReactNode }) => {
    return (
        <div className="bg-gray-25 min-h-screen">
            <div className="mx-auto flex max-w-3xl flex-col gap-8 px-4 py-8">
                <header className="flex flex-col items-center gap-5">
                    <Title typeLabel={typeForm} />
                    <Banner />
                </header>
                <main>
                    <Nav className="mx-auto mb-8 flex flex-row items-center justify-center gap-1.5 rounded-lg bg-white py-2 sm:mb-0 sm:max-w-xl sm:justify-evenly sm:gap-2.5 sm:rounded-b-none md:w-full" />
                    {children}
                </main>
            </div>
        </div>
    );
};

export default FormLayout;
