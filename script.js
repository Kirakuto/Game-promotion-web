
$(function () {
  //We save all the info in a variable
  var characterInfo = {
    James: "The protagonist returns to Silent Hill after receiving a letter from his wife, Mary.",
    Maria: "A woman who bears a striking resemblance to Mary and whom James meets in Silent Hill.",
    Angela: "A young woman searching for her mother in the fog-covered town.",
    Laura: "A young girl who knew Mary and has also come to Silent Hill.",
    Eddie: "A lonely man whom James encounters during his search."
  };

  //We create the accordion for more info
  $("#game-accordion").accordion({
    heightStyle: "content"
  });

  //Events to activate the animation of the iamges in the gallery
  $(".gImages")
  //On enter we add the class zoom transforming it
    .on("mouseenter", function () {
      $(this).addClass("zoom");
    })
    //On leave, we remove it
    .on("mouseleave", function () {
      $(this).removeClass("zoom");
    });

    //We make the characters images draggable in .characters
  $(".cImages").draggable({
    containment: ".characters",
    scroll: false
  });

  /**
   * We show the characters info when clicked
   */
  function showCharacterInfo(card) {
    //A reference to the card that caused the function,saving it
    var $card = $(card);
    var name = $card.find("img").attr("alt");
    //We save the info, wich is a child of the card
    var $info = $card.children(".character-info");

    //If there is info, when clicked we remove it
    if ($info.length) {
      $info.remove();
      //We flag the area as hidden
      $card.attr("aria-expanded", "false");
      return;
    }

    //Having info close, we insert it into card, as info was saved in the var character-info
    $card.append($("<div>", { class: "character-info" }));
    //We create the elements to containf the info, being the name the important finding its info value with characterInfo[name]
    $card.children(".character-info").html(
      "<strong>" + name + "</strong><p>" + characterInfo[name] + "</p>"
    );
    //We flagg the area as expanded
    $card.attr("aria-expanded", "true");
  }

  //When we click the character image we call the function to show the info.
  $(".cImages").on("click", function () {
    showCharacterInfo(this);
  }).on("keydown", function (event) {//We also do it when pressing enter...not working :c
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      showCharacterInfo(this);
    }
  });

  //Form validator when clicking the button (x-x)
  $("#review-form").on("submit", function (event) {
    event.preventDefault();//We prevent the submit default setting so it doesnt send it without validating

    //Trim to remove blanks
    var name = $("#review-name").val().trim();
    var comment = $("#review-text").val().trim();

    //If name or comment doesnt exist
    if (!name || !comment) {
      //Error message
      $("#review-error").text("Please enter your name and a comment.");
      return;
    }

    $("#review-error").text("");//The errors got solved
    $(".empty-reviews").remove();//Comments will no longer be empty

    //Elements that will be shown to the user
    //Title/header of the comment
    var $card = $("<article>", { class: "review-card" });
    var $header = $("<div>", { class: "review-header" }).append(
      $("<strong>").text(name)
    );
    //The body of the comment
    var $comment = $("<p>", { class: "comment-body" }).text(comment);
    //Elements that will be used to manipulate comments, stored conviniently in a variable
    var $editor = $(
      '<div class="comment-editor" hidden>' +
        '<label>Edit comment<textarea class="edit-comment-text" rows="3"></textarea></label>' +
        '<p class="comment-edit-error form-error" role="alert"></p>' +
        '<button type="button" class="save-comment">Save</button> ' +
        '<button type="button" class="cancel-edit">Cancel</button>' +
      "</div>"
    );
    //We append the elements to show the to the user, adding them to the DOM
    var $actions = $("<div>", { class: "review-actions" })
      .append($("<button>", { type: "button", class: "edit-review", text: "Edit" }))
      .append($("<button>", { type: "button", class: "delete-review", text: "Delete" }));

    $card.append($header, $comment, $editor, $actions);
    $("#review-list").append($card);
    this.reset();
  });

  //Function to edit the comment
  $("#review-list").on("click", ".edit-review", function () {
    //We select the ascendant and descendant elements and store in a variable
    var $editor = $(this).closest(".review-card").find(".comment-editor");
    //We open the editor text field and copy its contents to the actual comment
    $editor.find(".edit-comment-text").val(
      $editor.siblings(".comment-body").text()
    );
    $editor.find(".comment-edit-error").text("");//We clear errors
    $editor.prop("hidden", false);//Show the editor field
    $editor.find(".edit-comment-text").trigger("focus");//We give focus to said field
  }).on("click", ".save-comment", function () {//When the user clicks saves we start the actual copy
    var $editor = $(this).closest(".comment-editor");//Closest find the first ascending element
    var updatedComment = $editor.find(".edit-comment-text").val().trim();//Find the first descending, and we clean the input

    //If the edit field is empty we throw an error
    if (!updatedComment) {
      $editor.find(".comment-edit-error").text("The comment cannot be empty.");
      return;
    }

    //We update the text in comment
    $editor.siblings(".comment-body").text(updatedComment);
    //We hide the editing field
    $editor.prop("hidden", true);
  }).on("click", ".cancel-edit", function () {//Cancel button
    $(this).closest(".comment-editor").prop("hidden", true);//Hide edit field
  }).on("click", ".delete-review", function () {//Delete button
    $(this).closest(".review-card").remove();//We remove the comment on top

    //If the removed comment was the last we show the no comments message again
    if (!$("#review-list .review-card").length) {
      $("#review-list").append(
        $("<p>", {
          class: "empty-reviews",
          text: "There are no comments yet."
        })
      );
    }
  });

  //Form validation
  $("#contact-form").on("submit", function (event) {
    event.preventDefault();

    //We trim all variables
    var name = $("#contact-name").val().trim();
    var email = $("#contact-email").val().trim();
    var reason = $("#contact-reason").val();
    var message = $("#contact-message").val().trim();
    //We use ternary ops to save error messages
    var errors = {
      "contact-name": name ? "" : "Please enter your name.",//No name
      "contact-email": /^\S+@\S+\.\S+$$/.test(email)
        ? ""
        : "Please enter a valid email address.",//Wrong mail, tho the regex is super simple
      "contact-reason": reason ? "" : "Please, select a reason for your request.",//No reason
      "contact-message": message.length >= 10
        ? ""
        : "Your request must contain at least 10 characters."//Request too short
    };
    //Bool to see first invalid
    var firstInvalidField = null;

    //this is a foreach to show errors X_X
    $.each(errors, function (fieldId, error) {
      //We get wich field caused the error and its error text
      $("#" + fieldId + "-error").text(error);
      //If we find an error we flag it as invalid
      $("#" + fieldId).attr("aria-invalid", error ? "true" : "false");

      //If there is no saved firstInvalidField, we save this field as it
      if (error && !firstInvalidField) {
        firstInvalidField = $("#" + fieldId);
      }
    });

    //Focus to the fisrts invalid field so the user can start fixing it right away
    if (firstInvalidField) {
      $("#contact-feedback").text("");
      firstInvalidField.trigger("focus");
      return;
    }

    //If there are no errors, we give a validation message
    $("#contact-feedback").text(
      "Request validated. This demo does not send your data."
    );
    this.reset();
  });

  //When the user types something again we remove the flag of that area as invalid till next validation
  $("#contact-form").on("input change", "input, select, textarea", function () {
    $("#" + this.id + "-error").text("");
    $(this).attr("aria-invalid", "false");
  });
});