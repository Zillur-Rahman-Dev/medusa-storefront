import { Button, Heading, Text } from "@medusajs/ui"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

const SignInPrompt = () => {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div className="min-w-0">
        <Heading level="h2" className="text-base sm:text-lg font-bold text-zinc-900 dark:text-zinc-100">
          আপনার কি ইতিমধ্যে অ্যাকাউন্ট আছে?
        </Heading>
        <Text className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 mt-0.5">
          সহজ ও দ্রুত অর্ডারের জন্য লগইন করুন।
        </Text>
      </div>
      <div className="shrink-0">
        <LocalizedClientLink href="/account">
          <Button
            variant="secondary"
            className="h-9 sm:h-10 px-4 font-bold whitespace-nowrap"
            data-testid="sign-in-button"
          >
            লগইন করুন
          </Button>
        </LocalizedClientLink>
      </div>
    </div>
  )
}

export default SignInPrompt
