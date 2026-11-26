<?php

use Symfony\Component\Console\Output\ConsoleOutput;
use Symfony\Component\Console\Output\OutputInterface;

if (! function_exists('console_json')) {
    /**
     * Print any value as JSON to the console.
     */
    function console_json(mixed $data, bool $pretty = true): void
    {
        static $output = null;
        $output ??= new ConsoleOutput();

        $flags = JSON_UNESCAPED_UNICODE
            | JSON_UNESCAPED_SLASHES
            | JSON_PARTIAL_OUTPUT_ON_ERROR
            | ($pretty ? JSON_PRETTY_PRINT : 0);

        $output->writeln(
            json_encode($data, $flags),
            OutputInterface::OUTPUT_RAW // stops <tags> in your data being parsed as console styles
        );
    }
}