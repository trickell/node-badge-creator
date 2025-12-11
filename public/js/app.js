console.log("App.js is loaded");


$("#badgeForm").submit(function(e) {
    e.preventDefault();

    const formData = {
        username: $("#username").val(),
        type: $("#type").val(),
        apiKey: $("#apiKey").val(),
        customStyle: $("#check-5").is(":checked"),
        bgColor: $("#bgColor").val(),
        textColor: $("#textColor").val()
    };

    // Build the GET request URL with query parameters
    let getUrl = `/cards/?type=${formData.type}&username=${formData.username}&apiKey=${formData.apiKey}`;
    if (formData.customStyle) {
        getUrl += `&customStyle=true&bgColor=${encodeURIComponent(formData.bgColor)}&textColor=${encodeURIComponent(formData.textColor)}`;
    }

    $.ajax({
        type: "GET",
        url: getUrl,
        success: function(response) {
            console.log("Badge generated successfully:", response);
            $(".generatedBadge").html(response);
        },
        error: function(error) {
            console.error("Error generating badge:", error);
        }
    });

    console.log("Form Data Submitted: ", formData);
});

// Show or hide API Key field based on selected type
$("select#type").change(function() {
    const selectedType = $(this).val();
    if (selectedType == "dev") {
        $("#apiKeyContainer").show();
    } else {
        $("#apiKeyContainer").hide();
    }
});

// Show custom styles when "custom" is selected
$("input#check-5").change(function() {
    const selectedStyle = $(this).is(":checked");
    console.log("Selected Style: ", selectedStyle);
    if (selectedStyle == true) {
        $("#styleOptions").show();
    } else {
        $("#styleOptions").hide();
    }
});